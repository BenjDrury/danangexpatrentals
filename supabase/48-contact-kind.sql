-- Whether a contact is looking for a place or owns/manages one; null means not tagged yet.
-- Run: node scripts/run/run-sql.mjs supabase/48-contact-kind.sql

alter table public.partner_contacts
  add column if not exists kind text check (kind in ('renter', 'owner'));
