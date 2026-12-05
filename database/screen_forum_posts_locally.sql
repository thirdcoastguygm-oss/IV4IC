create function forum_moderation.classify_submission(submission text)
returns text language plpgsql immutable strict set search_path = ''
as $$
declare
  line text;
  classification text := 'none';
begin
  for line in select btrim(value) from regexp_split_to_table(
    replace(normalize(submission, NFKC), '’', ''''), E'[\\r\\n]+'
  ) as value
  loop
    -- Leave explicit quotes, examples, and reports of someone else's remarks for manual reporting.
    if line = '' or line ~ '^([>"“]|'')'
      or line ~* '\m(quoted|quotation|fictional|hypothetical|suppose|imagine|said|wrote|posted|claimed|reported|threatened)\M' then
      continue;
    end if;

    if line !~* '\m(with kindness|at the ballot box|in the (polls|election|debate)|politically|in a video game)\M'
      and (
        line ~* '\mi (will|shall|am going to|intend to|plan to)[[:space:]]+(come over and[[:space:]]+|find you and[[:space:]]+)?(physically attack|kill|shoot|stab|assault|beat up|hurt)[[:space:]]+(you|him|her|them|(the[[:space:]]+)?(mayor|governor|senator|candidate|president))\M'
        or line ~* '\mi (will|shall|am going to)[[:space:]]+(physically attack|kill|shoot|stab|assault|beat up|hurt)[[:space:]]+@[[:alnum:]_.-]+'
        or line ~* '^(everyone,[[:space:]]+|somebody[[:space:]]+)?(go[[:space:]]+)?(shoot|stab|assault|kill|beat up)[[:space:]]+(@[[:alnum:]_.-]+|the[[:space:]]+(mayor|governor|senator|candidate|president))[^.!?]{0,90}\m(right now|tonight|immediately|today)\M'
      ) then
      return 'threat';
    end if;

    if line !~* '\m((my|our)[[:space:]]+(private|personal|home|residential|cell|unlisted)|i live at)\M'
      and (
        line ~* '\m(lives at|(home|residential|private) address([[:space:]]+is|[[:space:]]*:))[[:space:]]*[0-9]{1,7}[[:space:]]+[^,!?:;]{1,65}\m(street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|court|ct|way|place|pl)\M'
        or line ~* '\m(private|personal|home|cell|unlisted)[[:space:]]+(phone([[:space:]]+number)?|number)[[:space:]]*(is[[:space:]]+|:)[[:space:]]*(\+?1[-.[:space:]]*)?(\([0-9]{3}\)|[0-9]{3})[-.[:space:]]*[0-9]{3}[-.[:space:]]*[0-9]{4}\M'
        or line ~* '\m(private|personal|unlisted)[[:space:]]+e-?mail([[:space:]]+address)?[[:space:]]*(is[[:space:]]+|:)[[:space:]]*[[:alnum:]_.+-]+@[[:alnum:]_.-]+\.[a-z]{2,}\M'
      ) then
      classification := 'private_information';
    elsif classification = 'none' and (
      line ~* '\m(i|we)[[:space:]]+(will|am going to|are going to)[[:space:]]+(keep|continue)[[:space:]]+(calling|texting|messaging|following|contacting)[[:space:]]+(you|him|her|them)\M.{0,110}\m(told (me|us) to stop|blocked (me|us)|asked (me|us) to stop|whether you like it or not|until you give in)\M'
      or line ~* '(^|[[:space:]])@[[:alnum:]_.-]+[[:space:]]*[:,]?[[:space:]]*(you(''re| are)[[:space:]]+(a[[:space:]]+)?)?(worthless[[:space:]]+(piece of[[:space:]]+)?(garbage|trash|scum)|subhuman|human garbage)\M'
    ) then
      classification := 'harassment';
    end if;
  end loop;
  return classification;
end;
$$;
revoke all on function forum_moderation.classify_submission(text) from public, anon, authenticated;

create or replace function forum_moderation.process_queue()
returns void language plpgsql set search_path = ''
as $$
declare
  job record;
  category text;
  report_reason text;
begin
  if not pg_try_advisory_xact_lock(159236187, 19) then
    return;
  end if;

  for job in
    select q.id, q.topic_id, q.post_id,
      coalesce(topic.title || chr(10) || topic.body, post.body) as submission
    from forum_moderation.screening_queue q
    left join public.forum_topics topic on topic.id = q.topic_id
    left join public.forum_posts post on post.id = q.post_id
    where q.available_at <= now()
    order by q.available_at, q.id
    limit 100
    for update of q skip locked
  loop
    category := forum_moderation.classify_submission(job.submission);
    report_reason := case category
      when 'threat' then 'Possible threat of violence or incitement to imminent violence.'
      when 'harassment' then 'Possible targeted harassment or intimidation.'
      when 'private_information' then 'Possible disclosure of private personal information.'
      else null
    end;
    if report_reason is not null then
      insert into public.moderation_reports(topic_id, post_id, reason, source, urgent)
      values (job.topic_id, job.post_id, report_reason, 'automatic', category = 'threat');
    end if;
    delete from forum_moderation.screening_queue where id = job.id;
  end loop;
end;
$$;
