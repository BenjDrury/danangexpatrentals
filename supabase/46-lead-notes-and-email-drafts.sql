-- 1) Keep the renter's own free-text notes (until now they were only in the notification email).
-- 2) Keep every AI-generated lead email so the admin can choose between versions.
-- Run: node scripts/run/run-sql.mjs supabase/46-lead-notes-and-email-drafts.sql

alter table public.leads add column if not exists notes text;

create table if not exists public.lead_email_drafts (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  created_at timestamptz not null default now(),
  subject text not null,
  body text not null,
  html text not null,
  instructions text,
  summary text
);

create index if not exists idx_lead_email_drafts_lead on public.lead_email_drafts (lead_id, created_at);

alter table public.lead_email_drafts enable row level security;

drop policy if exists "Admin all lead_email_drafts" on public.lead_email_drafts;
create policy "Admin all lead_email_drafts"
  on public.lead_email_drafts for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
