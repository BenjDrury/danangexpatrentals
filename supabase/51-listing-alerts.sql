-- When the admin was emailed that this realtor reached the listing target (once per company).
-- Run: node scripts/run/run-sql.mjs supabase/51-listing-alerts.sql

alter table public.estate_companies
  add column if not exists listing_alert_sent_at timestamptz;
