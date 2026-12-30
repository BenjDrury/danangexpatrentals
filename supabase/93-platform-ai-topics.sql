-- How often ChatGPT cites the public website, per topic, over the last 30 days. Shown to realtors under "Platform
-- performance". The nightly job in the admin app fills it from Peec AI (admin-website/lib/platform-ai-topics.ts).
--
-- Run: node scripts/run/run-sql.mjs supabase/93-platform-ai-topics.sql

create table if not exists public.platform_ai_topics (
  -- Peec's id and name of the topic.
  topic_id text primary key,
  topic text not null,
  -- ChatGPT answers to questions that do not name us, and how many of them cite us.
  answers integer not null check (answers > 0),
  cited integer not null check (cited between 0 and answers),
  first_day date not null,
  last_day date not null,
  updated_at timestamptz not null default now()
);
alter table public.platform_ai_topics enable row level security;
revoke all on public.platform_ai_topics from anon, authenticated;
grant all on public.platform_ai_topics to service_role;
