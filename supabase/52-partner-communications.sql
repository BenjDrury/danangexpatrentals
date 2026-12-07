-- Communication history with partners and realtors: messages opened or sent from the admin
-- app, and chats imported from WhatsApp. Admin only. (Leads use lead_communications.)

create table if not exists public.partner_communications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  estate_company_id uuid references public.estate_companies(id) on delete set null,
  phone text,          -- digits with country code, no "+"
  email text,
  contact_name text,
  channel text not null check (channel in ('email','whatsapp','zalo','phone','note')),
  direction text not null default 'outbound' check (direction in ('outbound','inbound','internal')),
  -- 'sent': we sent it. 'opened': handed to WhatsApp / the mail app. 'whatsapp_import': read from the chat.
  source text not null default 'sent' check (source in ('sent','opened','whatsapp_import')),
  subject text,
  body text not null default ''
);

create index if not exists idx_partner_comms_created on public.partner_communications (created_at desc);
create index if not exists idx_partner_comms_company on public.partner_communications (estate_company_id);

alter table public.partner_communications enable row level security;

drop policy if exists "Admin all partner_communications" on public.partner_communications;
create policy "Admin all partner_communications"
  on public.partner_communications
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
