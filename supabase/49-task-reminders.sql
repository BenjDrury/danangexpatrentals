-- Opt-in email reminders for Partner Studio tasks, one row per person.
-- RLS is on with no policies: only the server (service role) reads or writes.
-- Run: node scripts/run/run-sql.mjs supabase/49-task-reminders.sql

create table if not exists public.task_reminders (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  email text not null,
  locale text not null default 'en',
  enabled boolean not null default true,
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  sent_keys text[] not null default '{}',
  last_sent_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.task_reminders enable row level security;
revoke all on public.task_reminders from anon, authenticated;
