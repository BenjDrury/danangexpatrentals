-- Who can see what, step 1. The rules in plain words: docs/ACCESS-RULES.md.
-- Safe to run while the old site is still live. Step 2 (72) removes the old public access.
-- Run: node scripts/run/run-sql.mjs supabase/70-access-rules.sql

begin;

-- The signed-in partner's own company, null for everyone else.
create or replace function public.my_company_id() returns uuid
language sql stable security definer set search_path = public as $$
  select p.estate_company_id from public.profiles p where p.id = auth.uid() and p.role = 'partner'
$$;
revoke execute on function public.my_company_id() from public, anon;
grant execute on function public.my_company_id() to authenticated;

/* ---------- one realtor never sees another realtor ---------- */

-- Was: any partner could read every company's phone, WhatsApp and email.
drop policy if exists "Staff read estate_companies" on public.estate_companies;
drop policy if exists "Read own company" on public.estate_companies;
create policy "Read own company" on public.estate_companies for select to authenticated
  using (id = (select public.my_company_id()) or (select public.is_admin()));

-- Was: any partner could read every company's drafts and private notes.
drop policy if exists "Read published or staff apartments" on public.apartments;
drop policy if exists "Read own listings" on public.apartments;
create policy "Read own listings" on public.apartments for select to authenticated
  using (estate_company_id = (select public.my_company_id()) or (select public.is_admin()));

-- A partner edits their company's name, contacts and picture. The rest is ours.
-- current_user is only 'authenticated' for direct API calls, so claim_my_company() still works.
create or replace function public.estate_companies_lock_columns() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user = 'authenticated' and not public.is_admin() and
     (to_jsonb(new) - array['name','contact_phone','contact_whatsapp','contact_email','logo_url','updated_at'])
       is distinct from
     (to_jsonb(old) - array['name','contact_phone','contact_whatsapp','contact_email','logo_url','updated_at']) then
    raise exception 'Only admins can change this company field' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists trg_estate_companies_lock_columns on public.estate_companies;
create trigger trg_estate_companies_lock_columns before update on public.estate_companies
  for each row execute function public.estate_companies_lock_columns();

-- Requests keep the id of a deleted listing, and whoever owns the listing sees the renter's contact
-- details. So a partner never picks the id of a new listing.
create or replace function public.apartments_lock_columns() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user <> 'authenticated' or public.is_admin() then return new; end if;
  if tg_op = 'INSERT' then
    new.id := gen_random_uuid();
    new.view_count := 0;
    new.unique_view_count := 0;
  elsif new.id is distinct from old.id
     or new.estate_company_id is distinct from old.estate_company_id
     or new.view_count is distinct from old.view_count
     or new.unique_view_count is distinct from old.unique_view_count then
    raise exception 'Only admins can change this listing field' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists trg_apartments_lock_columns on public.apartments;
create trigger trg_apartments_lock_columns before insert or update on public.apartments
  for each row execute function public.apartments_lock_columns();

/* ---------- files ---------- */

-- The buckets stay public: a photo opens by its address. Listing the folders does not need to be public.
-- Partners write only in their own company's folder (was: any partner could delete every photo).
drop policy if exists "Public read apartment media" on storage.objects;
drop policy if exists "Partner upload apartment media" on storage.objects;
drop policy if exists "Partner update apartment media" on storage.objects;
drop policy if exists "Partner delete apartment media" on storage.objects;
drop policy if exists "Own company media" on storage.objects;
create policy "Own company media" on storage.objects for all to authenticated
  using (bucket_id = 'apartments' and
    ((storage.foldername(name))[1] = (select public.my_company_id())::text or (select public.is_admin())))
  with check (bucket_id = 'apartments' and
    ((storage.foldername(name))[1] = (select public.my_company_id())::text or (select public.is_admin())));

drop policy if exists "Public read avatars" on storage.objects;
drop policy if exists "Read own avatar" on storage.objects;
create policy "Read own avatar" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

/* ---------- what visitors may see of a listing ---------- */

-- The public site reads listings only from here. A new column on apartments stays private until it is added.
-- Runs with the owner's rights on purpose: visitors have no access to the table behind it.
create or replace view public.public_listings as
select
  a.id, a.area_id, a.estate_company_id, a.title, a.description, a.price, a.price_display, a.price_amount,
  a.price_currency, a.price_usd, a.price_vnd, a.main_image, a.images, a.bedrooms, a.bathrooms, a.size_sqm,
  a.features, a.available_from, a.min_lease_months, a.property_type, a.deposit_months, a.agency_fee_months,
  a.utilities_included, a.sort_order, a.created_at, a.updated_at, a.status, a.public_slug,
  a.last_validity_check, a.lat, a.lng, a.location_precision,
  (jsonb_typeof(a.attributes -> 'review') = 'array' and jsonb_array_length(a.attributes -> 'review') > 0) as review_flagged,
  public.apartment_value_score(a) as value_score
from public.apartments a
where a.status = 'available';
revoke all on public.public_listings from public, anon, authenticated;
grant select on public.public_listings to anon, authenticated;

-- The original Facebook post, for the "Sourced from" credit on one listing page. One listing at a time,
-- and never for a realtor who has claimed their account.
create or replace function public.public_listing_source(p_id uuid) returns text
language sql stable security definer set search_path = public as $$
  select a.source_url from public.apartments a
  where a.id = p_id and a.status = 'available'
    and not coalesce(a.estate_company_id = any (public.verified_company_ids()), false)
$$;
revoke execute on function public.public_listing_source(uuid) from public;
grant execute on function public.public_listing_source(uuid) to anon, authenticated;

create or replace function public.public_apartment_counts(cutoff timestamptz)
returns table (area_id text, n bigint)
language sql stable as $$
  select l.area_id, count(*) from public.public_listings l
  where l.last_validity_check >= cutoff group by l.area_id
$$;

-- Filters mirror website/app/hooks/useAreaApartments.ts.
create or replace function public.search_public_listings(
  cutoff timestamptz,
  f jsonb default '{}'::jsonb,
  sort text default 'recommended'
)
returns setof public.public_listings
language sql
stable
security invoker
as $$
  select a.*
  from public.public_listings a
  where a.last_validity_check >= cutoff
    and (coalesce(f->>'areaId', 'all') = 'all' or a.area_id = f->>'areaId')
    and (
      coalesce(f->>'unitType', 'all') = 'all'
      or (f->>'unitType' = 'studio' and coalesce(a.bedrooms, 0) = 0)
      or (f->>'unitType' = '1br' and a.bedrooms = 1)
      or (f->>'unitType' = '2br' and a.bedrooms = 2)
      or (f->>'unitType' = '3br' and a.bedrooms >= 3)
    )
    and (coalesce(f->>'propertyType', 'all') = 'all' or a.property_type = f->>'propertyType')
    and (f->>'minPrice' is null or a.price >= (f->>'minPrice')::numeric)
    and (f->>'maxPrice' is null or a.price <= (f->>'maxPrice')::numeric)
    and (coalesce((f->>'furnishedOnly')::boolean, false) = false
         or exists (select 1 from unnest(coalesce(a.features, '{}')) x where lower(x) like '%furnished%'))
    and (f->>'maxLeaseMonths' is null
         or (a.min_lease_months is not null and a.min_lease_months <= (f->>'maxLeaseMonths')::numeric))
    and (f->>'maxDepositMonths' is null
         or (a.deposit_months is not null and a.deposit_months <= (f->>'maxDepositMonths')::numeric))
    and (
      coalesce(f->>'utilities', 'all') = 'all'
      or (f->>'utilities' = 'included_or_partial' and a.utilities_included in ('included', 'partial'))
      or a.utilities_included = f->>'utilities'
    )
  order by
    coalesce(a.estate_company_id = any ((select public.verified_company_ids())::uuid[]), false) desc,
    case when sort = 'recommended' then a.value_score end desc nulls last,
    case when sort = 'price_asc' then a.price end asc nulls last,
    case when sort = 'price_desc' then a.price end desc nulls last,
    case when sort = 'newest' then coalesce(a.updated_at, a.created_at) end desc nulls last,
    a.created_at desc,
    a.id
$$;


/* ---------- renters ---------- */

create or replace function public.my_renter_requests(p_cutoff timestamptz)
returns table (
  id uuid, created_at timestamptz, budget_range text, move_date text, length_of_stay text, area_name text,
  asked_agent boolean, replied boolean, closed boolean,
  apartment_id uuid, title text, public_slug text, main_image text,
  price numeric, price_display text, price_amount numeric, price_currency text, price_usd numeric, price_vnd numeric,
  is_live boolean
) language sql stable security definer set search_path = public as $$
  with me as (
    select lower(u.email) as email from auth.users u
    where u.id = auth.uid() and u.email_confirmed_at is not null and u.email <> ''
      -- A partner can create a login for an address they invite. That login must not show the renter's requests.
      and not public.is_staff()
  ), mine as (
    select l.* from leads l join me on lower(trim(l.email)) = me.email
    order by l.created_at desc limit 200
  )
  select l.id, l.created_at, l.budget_range, l.move_date, l.length_of_stay,
    coalesce(ar.canonical_area_name, ar.name, l.preferred_area),
    l.apartment_id is not null and exists (
      select 1 from renter_asked_listings(l.customer_id) x where x.apartment_id = l.apartment_id),
    -- Messages are often logged on the newest request of the same person.
    exists (select 1 from lead_communications c join mine m on m.id = c.lead_id
      where c.direction = 'outbound' and c.counterparty = 'lead' and c.created_at >= l.created_at
        and c.body not like '[Sent automatically]%'),
    coalesce(cu.status in ('closed', 'lost'), false),
    l.apartment_id, a.title, a.public_slug, a.main_image,
    a.price::numeric, a.price_display::text, a.price_amount::numeric, a.price_currency, a.price_usd::numeric, a.price_vnd::numeric,
    coalesce((a.status is null or a.status = 'available') and a.last_validity_check >= p_cutoff, false)
  from mine l
  left join apartments a on a.id = l.apartment_id
    and (a.status is null or a.status in ('available', 'reserved', 'rented'))
  left join areas ar on ar.id = coalesce(a.area_id, l.area_id)
  left join customers cu on cu.id = l.customer_id
  order by l.created_at desc
$$;


commit;
