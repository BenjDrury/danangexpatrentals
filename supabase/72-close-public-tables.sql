-- Who can see what, step 2. The rules in plain words: docs/ACCESS-RULES.md.
-- Run only when the site that reads public_listings is live (it replaced reading apartments directly).
-- Run: node scripts/run/run-sql.mjs supabase/72-close-public-tables.sql

begin;

/* ---------- visitors (anon): nothing, except this list ---------- */

revoke all on all tables in schema public from anon, public;
revoke all on all sequences in schema public from anon, public;

grant select on public.public_listings, public.public_realtors, public.areas, public.apartment_types,
  public.activities, public.coworking_spaces, public.app_settings to anon;

-- The public forms. Only these columns: customer_id and created_at are set by the database.
grant insert (id, email, whatsapp, zalo, preferred_contact, budget_range, move_date, length_of_stay,
  preferred_area, apartment_id, area_id, notes, source) on public.leads to anon;
grant insert (name, email, whatsapp, company_name, facebook_page, role, areas, inventory_note, source)
  on public.partner_applications to anon;

drop policy if exists "Public read published apartments" on public.apartments;
drop function if exists public.search_public_apartments(timestamptz, jsonb, text);

/* ---------- signed-in users ---------- */

-- Row rules cannot stop these three, and the apps never need them.
revoke truncate, references, trigger on all tables in schema public from authenticated;

-- Server only: no signed-in user reads these, whatever a later policy says.
revoke all on public.listing_visitors, public.estate_company_integration_secrets from authenticated;

-- Our notes about a company are for admins, not for the company. The admin app reads them on the server.
revoke select on public.estate_companies from authenticated;
grant select (id, facebook_id, name, page_url, logo_url, page_followers, created_at, updated_at,
  contact_phone, contact_whatsapp, contact_email, claimed_at, show_on_site, profile_user_id)
  on public.estate_companies to authenticated;

/* ---------- functions ---------- */

-- Functions are callable by everyone unless we say otherwise, so take that away first.
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig, p.prorettype = 'trigger'::regtype as is_trigger
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prokind = 'f'
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  loop
    execute format('revoke execute on function %s from public, anon', f.sig);
    if f.is_trigger then execute format('revoke execute on function %s from authenticated', f.sig); end if;
  end loop;
end $$;

grant execute on function
  public.search_public_listings(timestamptz, jsonb, text),
  public.public_apartment_counts(timestamptz),
  public.public_listing_source(uuid),
  public.apartment_value_score(public.apartments),
  public.verified_company_ids(),
  public.record_listing_view(uuid, uuid),
  public.log_lead_auto_email(uuid, text, text)
to anon, authenticated;

revoke execute on function public.find_scrape_duplicate_candidates(text, text, text[], integer) from authenticated;
grant execute on function public.find_scrape_duplicate_candidates(text, text, text[], integer) to service_role;

/* ---------- from now on ---------- */

-- New tables, sequences and functions start closed. Each migration grants what it needs.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public;

commit;
