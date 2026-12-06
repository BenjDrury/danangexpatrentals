-- Security hardening. Run in the Supabase SQL editor or: node scripts/run/run-sql.mjs supabase/36-tighten-lead-access.sql
--
-- Problem: several tables allowed "any signed-in user" to read (to authenticated using (true)). With public
-- sign-ups enabled, any stranger who confirmed an email could read all leads and partner applications,
-- and the public API exposed unpublished scraped drafts and every realtor's phone/email.
--
-- After this: strangers see published listings only; leads/applications are admin-only; companies,
-- Facebook groups and drafts are readable only by admins and partners.

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin', 'partner'))
$$;

revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_staff() to authenticated;

-- Leads and partner applications: admin only (anonymous inserts from the public forms are unchanged).
drop policy if exists "Allow authenticated read leads" on public.leads;
create policy "Admin read leads" on public.leads for select to authenticated using (public.is_admin());

drop policy if exists "Allow authenticated read partner applications" on public.partner_applications;
create policy "Admin read partner applications" on public.partner_applications for select to authenticated using (public.is_admin());

-- Facebook groups: staff only.
drop policy if exists "Authenticated read facebook_groups" on public.facebook_groups;
create policy "Staff read facebook_groups" on public.facebook_groups for select to authenticated using (public.is_staff());

-- Apartments: the public (and any plain signed-in user) sees published listings only, matching the site's
-- own filter (status null or 'available'). Admins and partners still see drafts and hidden listings.
drop policy if exists "Allow public read apartments" on public.apartments;
create policy "Public read published apartments" on public.apartments for select to anon
  using (status is null or status = 'available');

drop policy if exists "Allow authenticated read apartments" on public.apartments;
create policy "Read published or staff apartments" on public.apartments for select to authenticated
  using (status is null or status = 'available' or public.is_staff());

-- Estate companies hold realtor phone/email/WhatsApp: staff only, never the public API.
drop policy if exists "Allow public read estate_companies" on public.estate_companies;
drop policy if exists "Allow authenticated read estate_companies" on public.estate_companies;
create policy "Staff read estate_companies" on public.estate_companies for select to authenticated using (public.is_staff());

-- Linter: move pg_trgm out of public and pin the search path of the duplicate lookup.
create schema if not exists extensions;
alter extension pg_trgm set schema extensions;
alter function public.find_scrape_duplicate_candidates(text, text, text[], int) set search_path = public, extensions;
