-- Emails copied from the shared mailbox (INBOX + Sent) when the address is one we already know
-- (a lead, a realtor/partner). Shown in the admin inbox threads. Admin only.
-- Run in the Supabase SQL editor or: node scripts/run/run-sql.mjs supabase/54-mailbox-messages.sql

create table if not exists public.mailbox_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  message_id text not null unique,        -- RFC Message-ID, or "<folder>:<uid>" when missing
  folder text not null,
  direction text not null check (direction in ('inbound','outbound')),
  sent_at timestamptz not null,
  from_email text,
  to_emails text[] not null default '{}',  -- lowercased recipients (To + Cc)
  subject text,
  body text not null default ''
);

create index if not exists idx_mailbox_messages_sent on public.mailbox_messages (sent_at desc);

alter table public.mailbox_messages enable row level security;

drop policy if exists "Admin all mailbox_messages" on public.mailbox_messages;
create policy "Admin all mailbox_messages"
  on public.mailbox_messages
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
