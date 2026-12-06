-- Communication log per lead: emails we send, replies, WhatsApp/Zalo/phone notes, and
-- anything exchanged with realtors about this request. Admin only.
-- Run in the Supabase SQL editor or: node scripts/run/run-sql.mjs supabase/43-lead-communications.sql

create table if not exists public.lead_communications (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  created_at timestamptz not null default now(),
  channel text not null check (channel in ('email','whatsapp','zalo','phone','note')),
  direction text not null check (direction in ('outbound','inbound','internal')),
  counterparty text not null default 'lead' check (counterparty in ('lead','realtor')),
  realtor_name text,
  apartment_id uuid references public.apartments(id) on delete set null,
  subject text,
  body text not null default ''
);

create index if not exists idx_lead_comms_lead on public.lead_communications (lead_id, created_at desc);

alter table public.lead_communications enable row level security;

drop policy if exists "Admin all lead_communications" on public.lead_communications;
create policy "Admin all lead_communications"
  on public.lead_communications
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
