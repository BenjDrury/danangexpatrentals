-- Feedback realtors send from Partner Studio: their message, the page they were on and recent browser logs.
-- Written by our server only (service role), read and ticked off by admins.
--
-- Run: node scripts/run/run-sql.mjs supabase/69-studio-feedback.sql

create table if not exists public.studio_feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references public.profiles (id) on delete set null,
  estate_company_id uuid references public.estate_companies (id) on delete set null,
  message text not null check (char_length(trim(message)) > 0 and char_length(message) <= 4000),
  page_path text not null check (char_length(page_path) <= 500),
  locale text,
  user_agent text check (char_length(user_agent) <= 400),
  viewport text check (char_length(viewport) <= 20),
  console_logs text check (char_length(console_logs) <= 16000),
  done_at timestamptz
);

create index if not exists studio_feedback_recent on public.studio_feedback (created_at desc);
create index if not exists studio_feedback_user_recent on public.studio_feedback (user_id, created_at desc);

alter table public.studio_feedback enable row level security;
revoke all on table public.studio_feedback from anon, authenticated;
grant select on table public.studio_feedback to authenticated;
grant update (done_at) on table public.studio_feedback to authenticated;

drop policy if exists "Admin read studio_feedback" on public.studio_feedback;
create policy "Admin read studio_feedback" on public.studio_feedback
  for select to authenticated using (public.is_admin());

drop policy if exists "Admin tick off studio_feedback" on public.studio_feedback;
create policy "Admin tick off studio_feedback" on public.studio_feedback
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
