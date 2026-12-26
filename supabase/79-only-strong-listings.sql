-- Visitors see only strong listings from active realtors (26 Dec 2026).
-- A listing is public when it is available and one of these is true:
--   1. its realtor has logged in to Partner Studio (whatever the quality), or
--   2. we added it by hand (no Facebook post behind it), or
--   3. its realtor has at least 5 available listings, and it has a price, 5 photos, a description of
--      120 characters and no import warning.
-- Nothing in `apartments` changes: imports follow the rule by themselves, and a realtor's listings
-- come back when they log in. To undo it, run the view from 70-access-rules.sql again.
-- Run: node scripts/run/run-sql.mjs supabase/79-only-strong-listings.sql

begin;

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
where a.status = 'available'
  and (
    a.estate_company_id in (select e.id from public.estate_companies e where e.claimed_at is not null)
    or (a.source_url is null and a.source_post_id is null)
    or (
      a.estate_company_id in (
        select b.estate_company_id from public.apartments b
        where b.status = 'available' and b.estate_company_id is not null
        group by b.estate_company_id having count(*) >= 5
      )
      and coalesce(a.price_usd, 0) > 0
      and length(coalesce(a.description, '')) >= 120
      and (select count(distinct u) from unnest(array_append(a.images, a.main_image)) u where u is not null) >= 5
      and not coalesce(jsonb_typeof(a.attributes -> 'review') = 'array'
        and jsonb_array_length(a.attributes -> 'review') > 0, false)
    )
  );

commit;
