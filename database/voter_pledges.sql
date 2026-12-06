create schema if not exists voter_pledge_private;
revoke all on schema voter_pledge_private from public, anon, authenticated;
grant usage on schema voter_pledge_private to anon, authenticated;

create table voter_pledge_private.signatures (
  user_id uuid primary key references auth.users(id) on delete cascade,
  signed_at timestamptz not null default now()
);

alter table voter_pledge_private.signatures enable row level security;
revoke all on table voter_pledge_private.signatures from public, anon, authenticated;

-- Only counts are public. The caller's district and signature status are derived
-- from their session, with no public lookup by account or arbitrary district.
create function voter_pledge_private.summary()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with viewer as (
    select case when coalesce(auth.jwt()->>'is_anonymous', 'false') = 'false'
      then auth.uid() end as user_id
  ),
  district_counts as (
    select p.district_id, count(*) as total
    from voter_pledge_private.signatures s
    join public.member_profiles p on p.user_id = s.user_id
    where p.district_id is not null
    group by p.district_id
  ),
  home_district as (
    select d.id, d.district_number, st.name as state_name, coalesce(dc.total, 0) as total
    from viewer v
    join public.member_profiles p on p.user_id = v.user_id
    join public.congressional_districts d on d.id = p.district_id
    join public.states st on st.code = d.state_code
    left join district_counts dc on dc.district_id = d.id
  ),
  top_districts as (
    select d.id, d.district_number, st.name as state_name, dc.total
    from district_counts dc
    join public.congressional_districts d on d.id = dc.district_id
    join public.states st on st.code = d.state_code
    order by dc.total desc, d.id
    limit 5
  )
  select jsonb_build_object(
    'national_total', (select count(*) from voter_pledge_private.signatures),
    'home_district', (select to_jsonb(h) from home_district h),
    'top_districts', coalesce((select jsonb_agg(t order by t.total desc, t.id) from top_districts t), '[]'::jsonb),
    'signed', exists (
      select 1 from voter_pledge_private.signatures s join viewer v on v.user_id = s.user_id
    )
  );
$$;

create function voter_pledge_private.sign()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  signer uuid := auth.uid();
begin
  if signer is null
     or coalesce(auth.jwt()->>'is_anonymous', 'false') <> 'false'
     or not exists (
       select 1 from auth.users u where u.id = signer and u.email_confirmed_at is not null
     ) then
    raise exception 'Sign in with a confirmed email to sign the pledge.' using errcode = '42501';
  end if;

  insert into voter_pledge_private.signatures (user_id)
  values (signer)
  on conflict (user_id) do nothing;

  return voter_pledge_private.summary();
end;
$$;

create function public.voter_pledge_summary()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select voter_pledge_private.summary();
$$;

create function public.sign_voter_pledge()
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select voter_pledge_private.sign();
$$;

revoke all on function voter_pledge_private.summary(), public.voter_pledge_summary() from public, anon, authenticated;
grant execute on function voter_pledge_private.summary(), public.voter_pledge_summary() to anon, authenticated;
revoke all on function voter_pledge_private.sign(), public.sign_voter_pledge() from public, anon, authenticated;
grant execute on function voter_pledge_private.sign(), public.sign_voter_pledge() to authenticated;
