-- The questions about finding a home where ChatGPT cites the public website most, over the last 30 days. Shown to realtors
-- under "Platform performance". The nightly job in the admin app fills it (admin-website/lib/platform-ai-questions.ts).
-- Replaces the topics of 93-platform-ai-topics.sql, most of which were not about finding a home.
--
-- Run: node scripts/run/run-sql.mjs supabase/95-platform-ai-questions.sql

create table if not exists public.platform_ai_questions (
  question_id text primary key,
  question text not null,
  -- ChatGPT's answers to it, and how many of them cite us.
  answers integer not null check (answers > 0),
  cited integer not null check (cited between 0 and answers),
  -- How many questions about finding a home were compared.
  compared integer not null check (compared > 0),
  first_day date not null,
  last_day date not null,
  updated_at timestamptz not null default now()
);
alter table public.platform_ai_questions enable row level security;
revoke all on public.platform_ai_questions from anon, authenticated;
grant all on public.platform_ai_questions to service_role;

drop table if exists public.platform_ai_topics;
notify pgrst, 'reload schema';
