-- WhatsApp-only partner invites use placeholder addresses (<number>@wa.danangexpatrentals.com).
-- A pending link for one can set that account's password, so only admins may read or write them.
-- Restrictive = applies on top of the existing partner policies from 18-partner-invites.sql.
-- Run: node scripts/run/run-sql.mjs supabase/44-whatsapp-invites-admin-only.sql

drop policy if exists "WhatsApp invites are admin only" on public.partner_invites;
create policy "WhatsApp invites are admin only"
  on public.partner_invites as restrictive for all to authenticated
  using (lower(trim(email)) not like '%@wa.danangexpatrentals.com' or public.is_admin())
  with check (lower(trim(email)) not like '%@wa.danangexpatrentals.com' or public.is_admin());
