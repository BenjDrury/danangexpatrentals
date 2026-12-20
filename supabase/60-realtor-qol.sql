-- Partner Studio quality of life: lease end dates (relist reminders), lead fit filter,
-- and a ledger of paid AI calls (listing import) for caps and a monthly budget.
-- Run: node scripts/run/run-sql.mjs supabase/60-realtor-qol.sql

-- When the current lease on a rented listing ends. Home suggests relisting before then.
alter table public.apartments add column if not exists lease_ends_on date;
comment on column public.apartments.lease_ends_on is
  'Rented listings: when the current lease ends. Drives the relist reminder. Cleared on relist.';

-- Per person: only show and email requests that fit one of their listings
-- (budget vs price, stay vs minimum lease, move-in vs available from).
alter table public.partner_lead_alerts
  add column if not exists only_fitting boolean not null default false;

-- Every paid AI call made from Partner Studio. Server-only (service role).
create table if not exists public.ai_usage (
  id bigserial primary key,
  estate_company_id uuid references public.estate_companies(id) on delete set null,
  user_id uuid references public.profiles(id) on delete set null,
  feature text not null,
  model text not null,
  cost_usd numeric(10, 5) not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists ai_usage_created_at_idx on public.ai_usage (created_at);
create index if not exists ai_usage_company_created_idx on public.ai_usage (estate_company_id, created_at);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;
