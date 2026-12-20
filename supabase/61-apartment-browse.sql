-- Server-side browsing for /apartments.
-- PostgREST returns at most 1000 rows per request, so loading every listing in one query silently
-- dropped everything past the first 1000. The page now asks for one page at a time and gets
-- the sidebar counts from a separate, cheap query.
--
-- Both functions are SECURITY INVOKER: the "Public read published apartments" RLS policy still applies.
-- The validity cutoff is passed in by the app (lib/listing-validity.ts stays the single source of truth).

-- "Best value" score. Mirrors listingValueScore() in website/lib/listing-score.ts: change both together.
create or replace function public.apartment_value_score(a public.apartments)
returns double precision
language sql
immutable
as $$
  with base as (
    select
      coalesce(a.price_usd, a.price)::double precision as price,
      (a.property_type in ('house', 'villa')) as is_house,
      least(5, greatest(0, coalesce(a.bedrooms, 0))) as beds,
      (jsonb_typeof(a.attributes -> 'review') = 'array' and jsonb_array_length(a.attributes -> 'review') > 0) as flagged
  ),
  space as (
    select b.*,
      case
        when coalesce(a.size_sqm, 0) > 0 then least(a.size_sqm::double precision, case when b.is_house then 150 else 200 end)
        else least(
          (case b.beds when 0 then 28 when 1 then 45 when 2 then 70 when 3 then 100 when 4 then 130 else 160 end)
            * (case when b.is_house then 1.25 else 1 end),
          case when b.is_house then 150 else 200 end)
      end as est_space
    from base b
  ),
  pts as (
    select s.*,
      coalesce((
        select sum(case lower(f)
          when 'pool' then 3 when 'sea view' then 3 when 'near beach' then 2 when 'gym' then 2
          when 'furnished' then 2 when 'semi-furnished' then 1 when 'balcony' then 1 when 'elevator' then 1
          when 'parking' then 1 when 'washing machine' then 1 when 'air conditioning' then 1
          when 'workspace / desk' then 0.5 when 'pet friendly' then 0.5 else 0 end)
        from unnest(coalesce(a.features, '{}')) as f
      ), 0)
      + case a.utilities_included when 'included' then 1.5 when 'partial' then 0.75 else 0 end as amenity
    from space s
  )
  select case
    when p.price is null or p.price <= 0 then 0
    else (p.est_space * (1 + 0.05 * p.amenity)) / greatest(p.price, 150)
      * (case when p.price < 150 then 0.3 else 1 end)
      * (case when p.flagged then 0.4 else 1 end)
  end
  from pts p
$$;

-- Filtered, sorted public listings. Call with .range() for one page and count: 'exact' for the total.
-- Filters mirror website/app/hooks/useAreaApartments.ts.
create or replace function public.search_public_apartments(
  cutoff timestamptz,
  f jsonb default '{}'::jsonb,
  sort text default 'recommended'
)
returns setof public.apartments
language sql
stable
security invoker
as $$
  select a.*
  from public.apartments a
  where (a.status is null or a.status = 'available')
    and a.last_validity_check >= cutoff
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
    case when sort = 'recommended' then public.apartment_value_score(a) end desc nulls last,
    case when sort = 'price_asc' then a.price end asc nulls last,
    case when sort = 'price_desc' then a.price end desc nulls last,
    case when sort = 'newest' then coalesce(a.updated_at, a.created_at) end desc nulls last,
    a.created_at desc,
    a.id
$$;

-- Counts service: public listings per area, for the filter sidebar.
create or replace function public.public_apartment_counts(cutoff timestamptz)
returns table (area_id text, n bigint)
language sql
stable
security invoker
as $$
  select a.area_id, count(*)
  from public.apartments a
  where (a.status is null or a.status = 'available')
    and a.last_validity_check >= cutoff
  group by a.area_id
$$;

grant execute on function public.apartment_value_score(public.apartments) to anon, authenticated;
grant execute on function public.search_public_apartments(timestamptz, jsonb, text) to anon, authenticated;
grant execute on function public.public_apartment_counts(timestamptz) to anon, authenticated;
