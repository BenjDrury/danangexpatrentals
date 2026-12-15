-- Realtor lead alerts: who wants emails about leads, what we already emailed, and the viewing
-- info a realtor sends back. RLS is on with no policies: only the server (service role) touches them.
-- Run: node scripts/run/run-sql.mjs supabase/57-partner-lead-alerts.sql

create table if not exists public.partner_lead_alerts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  email text,
  locale text not null default 'en',
  notify_own boolean not null default true,
  notify_similar boolean not null default true,
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  updated_at timestamptz not null default now()
);

create table if not exists public.partner_lead_notified (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  kind text not null check (kind in ('own', 'similar')),
  sent_at timestamptz not null default now(),
  primary key (user_id, lead_id, kind)
);

create table if not exists public.lead_viewing_replies (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  apartment_id uuid references public.apartments(id) on delete set null,
  estate_company_id uuid not null references public.estate_companies(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists lead_viewing_replies_lead_idx on public.lead_viewing_replies (lead_id);

alter table public.partner_lead_alerts enable row level security;
alter table public.partner_lead_notified enable row level security;
alter table public.lead_viewing_replies enable row level security;
revoke all on public.partner_lead_alerts, public.partner_lead_notified, public.lead_viewing_replies from anon, authenticated;
