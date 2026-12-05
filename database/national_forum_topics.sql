insert into public.forums (slug, title)
values
  ('national-healthcare-reform', 'Health Care Reform'),
  ('national-congressional-reform', 'Congressional Reform'),
  ('national-election-reform', 'Election Reform')
on conflict (slug) do nothing;
