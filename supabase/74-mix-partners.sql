-- Partners' listings still come first, but every third place goes to a realtor without a partner account,
-- within whatever filters and sort are set. Same search as 70-access-rules.sql otherwise.
-- website/lib/listing-score.ts mixPartners() does the same for the area pages.
--
-- Run: node scripts/run/run-sql.mjs supabase/74-mix-partners.sql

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
  select (h.listing).*
  from (
    select a as listing, p.partner,
      row_number() over (partition by p.partner order by
        case when sort = 'recommended' then a.value_score end desc nulls last,
        case when sort = 'price_asc' then a.price end asc nulls last,
        case when sort = 'price_desc' then a.price end desc nulls last,
        case when sort = 'newest' then coalesce(a.updated_at, a.created_at) end desc nulls last,
        a.created_at desc,
        a.id
      ) as n
    from public.public_listings a
    cross join lateral (select coalesce(a.estate_company_id = any ((select public.verified_company_ids())::uuid[]), false) as partner) p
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
  ) h
  -- Partners take places 1, 2, 4, 5, 7, 8…, the others 3, 6, 9… When one side runs out, the other follows on.
  order by case when h.partner then h.n + (h.n - 1) / 2 else h.n * 3 end
$$;
