-- A partner can use their own profile as the company profile (independent agents).
-- profile_user_id is whose profile the company follows; null means the company is edited on its own.
-- Run: node scripts/run/run-sql.mjs supabase/47-company-uses-profile.sql

alter table public.estate_companies
  add column if not exists profile_user_id uuid references public.profiles(id) on delete set null;
