-- Daily totals of the public website, shown to realtors in Partner Studio under "Platform performance".
-- A daily job in the admin app fills it from PostHog (admin-website/lib/platform-days.ts). Totals only, nobody's details.
--
-- Run: node scripts/run/run-sql.mjs supabase/92-platform-days.sql

create table if not exists public.platform_days (
  -- In Da Nang time. Only days that are over.
  day date primary key,
  visits integer not null check (visits >= 0),
  listing_views integer not null check (listing_views >= 0),
  -- Views of homes whose realtor had claimed their account by that day.
  partner_listing_views integer not null check (partner_listing_views between 0 and listing_views),
  updated_at timestamptz not null default now()
);
alter table public.platform_days enable row level security;
revoke all on public.platform_days from anon, authenticated;
grant all on public.platform_days to service_role;
