create extension if not exists pg_cron;
create extension if not exists pg_net;
revoke all on schema net from public, anon, authenticated;
revoke all on all tables in schema net from public, anon, authenticated;
revoke execute on all functions in schema net from public, anon, authenticated;

create schema if not exists forum_moderation;
revoke all on schema forum_moderation from public, anon, authenticated;

create table forum_moderation.screening_queue (
  id bigint generated always as identity primary key,
  topic_id uuid references public.forum_topics(id) on delete cascade,
  post_id uuid references public.forum_posts(id) on delete cascade,
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  request_id bigint,
  sent_at timestamptz,
  check (num_nonnulls(topic_id, post_id) = 1)
);
alter table forum_moderation.screening_queue enable row level security;
create index on forum_moderation.screening_queue(available_at, id) where request_id is null;
create index on forum_moderation.screening_queue(request_id) where request_id is not null;

alter table public.moderation_reports
  alter column reporter_id drop not null,
  add column source text not null default 'member',
  add column urgent boolean not null default false,
  add column reviewed_at timestamptz,
  add constraint report_source_check check (
    (source = 'member' and reporter_id is not null and not urgent)
    or (source = 'automatic' and reporter_id is null)
  );

grant update(reviewed_at) on public.moderation_reports to authenticated;
create policy staff_review_automatic_report on public.moderation_reports
  for update to authenticated
  using (source = 'automatic' and exists (
    select 1 from public.member_roles
    where user_id = (select auth.uid()) and role in ('admin', 'moderator')
  ))
  with check (source = 'automatic' and exists (
    select 1 from public.member_roles
    where user_id = (select auth.uid()) and role in ('admin', 'moderator')
  ));
create index on public.moderation_reports(created_at desc) where urgent and reviewed_at is null;

create function forum_moderation.enqueue_submission()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if TG_TABLE_NAME = 'forum_topics' then
    insert into forum_moderation.screening_queue(topic_id) values (new.id);
  else
    insert into forum_moderation.screening_queue(post_id) values (new.id);
  end if;
  return new;
end;
$$;
revoke all on function forum_moderation.enqueue_submission() from public, anon, authenticated;

create trigger queue_new_discussion after insert on public.forum_topics
  for each row when (new.status = 'published') execute function forum_moderation.enqueue_submission();
create trigger queue_new_reply after insert on public.forum_posts
  for each row when (new.status = 'published') execute function forum_moderation.enqueue_submission();

create function forum_moderation.process_queue()
returns void language plpgsql set search_path = ''
as $$
declare
  job record;
  category text;
  report_reason text;
  worker_secret text;
begin
  if not pg_try_advisory_xact_lock(159236187, 19) then
    return;
  end if;

  for job in
    select q.*, response.status_code, response.content
    from forum_moderation.screening_queue q
    left join net._http_response response on response.id = q.request_id
    where q.request_id is not null
      and (response.id is not null or q.sent_at < now() - interval '3 minutes')
  loop
    category := null;
    if job.status_code = 200 then
      begin
        category := job.content::jsonb ->> 'category';
      exception when invalid_text_representation then
        category := null;
      end;
    end if;

    report_reason := case category
      when 'threat' then 'Possible threat of violence or incitement to imminent violence.'
      when 'harassment' then 'Possible targeted harassment or intimidation.'
      when 'private_information' then 'Possible disclosure of private personal information.'
      else null
    end;

    if category is distinct from 'none' and report_reason is null then
      raise warning 'Forum screening failed for queue item %, attempt %, HTTP %', job.id, job.attempts, job.status_code;
      if job.attempts < 5 then
        update forum_moderation.screening_queue
        set request_id = null, sent_at = null,
          available_at = now() + make_interval(mins => job.attempts * job.attempts)
        where id = job.id;
        continue;
      end if;
      report_reason := 'Automatic screening was unavailable. Review this submission manually.';
    end if;

    if report_reason is not null then
      insert into public.moderation_reports(topic_id, post_id, reason, source, urgent)
      values (job.topic_id, job.post_id, report_reason, 'automatic', category is not distinct from 'threat');
    end if;
    delete from forum_moderation.screening_queue where id = job.id;
  end loop;

  select decrypted_secret into worker_secret from vault.decrypted_secrets
  where name = 'iv4ic_forum_moderation_worker';
  if worker_secret is null then
    raise warning 'Forum screening worker secret is missing';
    return;
  end if;

  for job in
    select q.id, coalesce(topic.title, parent.title, '') as title,
      coalesce(topic.body, post.body) as body,
      case when q.post_id is null then 'discussion' else 'reply' end as kind
    from forum_moderation.screening_queue q
    left join public.forum_topics topic on topic.id = q.topic_id
    left join public.forum_posts post on post.id = q.post_id
    left join public.forum_topics parent on parent.id = post.topic_id
    where q.request_id is null and q.available_at <= now()
    order by q.available_at, q.id
    limit 10
  loop
    update forum_moderation.screening_queue
    set attempts = attempts + 1, sent_at = now(),
      request_id = net.http_post(
        url := 'https://iv4ic.vercel.app/api/moderation/screen',
        body := jsonb_build_object('kind', job.kind, 'title', job.title, 'body', job.body),
        headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || worker_secret),
        timeout_milliseconds := 23000
      )
    where id = job.id;
  end loop;
end;
$$;
revoke all on function forum_moderation.process_queue() from public, anon, authenticated;

select cron.schedule('iv4ic-forum-moderation', '* * * * *', 'select forum_moderation.process_queue()');
