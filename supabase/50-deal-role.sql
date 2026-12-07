-- How a linked contact relates to the listing: its owner (or manager), or a prospect looking at it.
-- Run: node scripts/run/run-sql.mjs supabase/50-deal-role.sql

alter table public.partner_deals
  add column if not exists role text not null default 'prospect' check (role in ('owner', 'prospect'));
