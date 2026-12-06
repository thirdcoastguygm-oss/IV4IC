create schema if not exists candidate_membership_private;
revoke all on schema candidate_membership_private from public, anon, authenticated;
grant usage on schema candidate_membership_private to anon, authenticated;

-- Moderators and administrators already have an account-scoped role record.
-- Applicants cannot assign or alter those roles.
create function candidate_membership_private.can_review()
returns boolean
language sql stable security invoker set search_path = ''
as $$
  select coalesce(auth.jwt()->>'is_anonymous', 'false') = 'false'
    and exists (
      select 1 from public.member_roles
      where user_id = auth.uid() and role in ('admin', 'moderator')
    );
$$;
revoke all on function candidate_membership_private.can_review() from public, anon, authenticated;
grant execute on function candidate_membership_private.can_review() to authenticated;

alter table public.candidate_profiles
  add constraint candidate_profile_valid_details check (
    char_length(btrim(name)) between 2 and 100
    and char_length(biography) <= 1500
    and (website is null or (char_length(website) <= 500 and website ~* '^https?://'))
    and (
      office = 'president'
      or (office = 'house' and state_code is not null and district_id is not null
           and split_part(district_id, '-', 1) = state_code)
      or (office = 'senate' and state_code is not null and district_id is null)
    )
  ) not valid;

create unique index candidate_one_registration_per_race
  on public.candidate_profiles (owner_id, office, election_year, coalesce(state_code, ''), coalesce(district_id, ''));

drop policy candidate_read on public.candidate_profiles;
create policy candidate_read on public.candidate_profiles for select to authenticated
  using (owner_id = (select auth.uid()) or (select candidate_membership_private.can_review()));
drop policy candidate_insert on public.candidate_profiles;
create policy candidate_insert on public.candidate_profiles for insert to authenticated
  with check (
    owner_id = (select auth.uid()) and status = 'pending' and office in ('house', 'senate')
    and coalesce((select auth.jwt()->>'is_anonymous'), 'false') = 'false'
  );
grant select(owner_id), update(status) on public.candidate_profiles to authenticated;
create policy candidate_review on public.candidate_profiles for update to authenticated
  using (owner_id <> (select auth.uid()) and (select candidate_membership_private.can_review()))
  with check (owner_id <> (select auth.uid()) and status in ('approved', 'rejected')
    and (select candidate_membership_private.can_review()));

create table public.organizer_memberships (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);
alter table public.organizer_memberships enable row level security;
revoke all on public.organizer_memberships from public, anon, authenticated;
grant select, insert(user_id), update(status) on public.organizer_memberships to authenticated;
create policy organizers_read on public.organizer_memberships for select to authenticated
  using (user_id = (select auth.uid()) or (select candidate_membership_private.can_review()));
create policy organizers_apply on public.organizer_memberships for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending'
    and coalesce((select auth.jwt()->>'is_anonymous'), 'false') = 'false');
create policy organizers_review on public.organizer_memberships for update to authenticated
  using (user_id <> (select auth.uid()) and (select candidate_membership_private.can_review()))
  with check (user_id <> (select auth.uid()) and status in ('approved', 'rejected')
    and (select candidate_membership_private.can_review()));

-- Reviewers see applicant emails only for organizer applications, never in the directory.
create function candidate_membership_private.organizer_review_queue()
returns table (user_id uuid, email text, status text, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select o.user_id, u.email::text, o.status, o.created_at
  from public.organizer_memberships o
  join auth.users u on u.id = o.user_id
  where (select candidate_membership_private.can_review())
  order by o.created_at, o.user_id;
$$;

grant select(candidate_id, pledge_version, signed_at) on public.candidate_pledges to authenticated;
create policy candidate_signature_owner_read on public.candidate_pledges for select to authenticated
  using (exists (
    select 1 from public.candidate_profiles c
    where c.id = candidate_id and c.owner_id = (select auth.uid())
  ));

create function candidate_membership_private.sign(candidate uuid)
returns timestamptz
language plpgsql security definer set search_path = ''
as $$
declare
  signer uuid := auth.uid();
  signature_date timestamptz;
begin
  if signer is null or coalesce(auth.jwt()->>'is_anonymous', 'false') <> 'false'
     or not exists (select 1 from auth.users u where u.id = signer and u.email_confirmed_at is not null) then
    raise exception 'Sign in with a confirmed email to sign the candidate pledge.' using errcode = '42501';
  end if;
  perform 1 from public.candidate_profiles c
    where c.id = candidate and c.owner_id = signer and c.status = 'approved'
      and c.office in ('house', 'senate') for update;
  if not found then
    raise exception 'Only approved candidates can sign for their own race.' using errcode = '42501';
  end if;

  insert into public.candidate_pledges (candidate_id, pledge_version)
    values (candidate, 'iv4ic-candidate-v1')
    on conflict (candidate_id, pledge_version) do nothing;
  select p.signed_at into strict signature_date from public.candidate_pledges p
    where p.candidate_id = candidate and p.pledge_version = 'iv4ic-candidate-v1';
  return signature_date;
end;
$$;

create function candidate_membership_private.directory()
returns table (
  id uuid, name text, office text, state_name text, district_number integer,
  election_year integer, biography text, website text, signed_at timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select c.id, c.name, c.office, st.name, d.district_number, c.election_year, c.biography, c.website, p.signed_at
  from public.candidate_profiles c
  join public.candidate_pledges p on p.candidate_id = c.id and p.pledge_version = 'iv4ic-candidate-v1'
  join public.states st on st.code = c.state_code
  left join public.congressional_districts d on d.id = c.district_id
  where c.status = 'approved' and c.office in ('house', 'senate')
  order by c.election_year desc, st.name, c.office, d.district_number, c.name, c.id;
$$;

create function public.organizer_review_queue()
returns table (user_id uuid, email text, status text, created_at timestamptz)
language sql stable security invoker set search_path = ''
as $$ select * from candidate_membership_private.organizer_review_queue(); $$;

create function public.sign_candidate_pledge(candidate uuid)
returns timestamptz
language sql security invoker set search_path = ''
as $$ select candidate_membership_private.sign(candidate); $$;

create function public.signed_candidate_directory()
returns table (
  id uuid, name text, office text, state_name text, district_number integer,
  election_year integer, biography text, website text, signed_at timestamptz
)
language sql stable security invoker set search_path = ''
as $$ select * from candidate_membership_private.directory(); $$;

revoke all on function candidate_membership_private.organizer_review_queue(), public.organizer_review_queue(),
  candidate_membership_private.sign(uuid), public.sign_candidate_pledge(uuid),
  candidate_membership_private.directory(), public.signed_candidate_directory() from public, anon, authenticated;
grant execute on function candidate_membership_private.organizer_review_queue(), public.organizer_review_queue(),
  candidate_membership_private.sign(uuid), public.sign_candidate_pledge(uuid) to authenticated;
grant execute on function candidate_membership_private.directory(), public.signed_candidate_directory() to anon, authenticated;
