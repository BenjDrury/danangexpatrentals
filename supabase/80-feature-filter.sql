-- Adds one filter to 78: f->'features', a list of features a home must all have (e.g. ["Pet friendly","Pool"]).
-- Same order, other filters and mix of partners. Still reads only the public_listings view.
--
-- Run: node scripts/run/run-sql.mjs supabase/80-feature-filter.sql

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
  with hits as (
    select a as listing, p.partner, a.estate_company_id as company,
      row_number() over (partition by p.partner order by
        case when sort = 'recommended' then a.value_score end desc nulls last,
        case when sort = 'price_asc' then a.price end asc nulls last,
        case when sort = 'price_desc' then a.price end desc nulls last,
        case when sort = 'newest' then coalesce(a.updated_at, a.created_at) end desc nulls last,
        a.created_at desc,
        a.id
      ) as rank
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
      and not exists (
        select 1 from jsonb_array_elements_text(coalesce(f->'features', '[]'::jsonb)) wanted
        where not exists (select 1 from unnest(coalesce(a.features, '{}')) x where lower(x) = lower(wanted))
      )
  ),
  turns as (
    select *,
      row_number() over (partition by company order by rank) as turn,
      min(rank) over (partition by company) as company_best,
      count(*) over (partition by partner) as total
    from hits
  ),
  -- Best value: partners take turns, so one with many listings does not fill the page. The first 30 others
  -- (at most a third of them) go last: the cheapest for their size are usually poor listings.
  -- Other sorts keep their order.
  numbered as (
    select listing, partner,
      row_number() over (partition by partner order by
        case when partner and sort = 'recommended' then turn end,
        case when partner and sort = 'recommended' then company_best end,
        case when not partner and sort = 'recommended' then rank <= least(30, total / 3) end,
        rank
      )::int as n
    from turns
  ),
  -- Every three places hold two partners and one other. Its place in the three varies, so the others do not
  -- line up in one column; the pattern never puts two of them next to or below each other.
  placed as (
    select *, case when partner then (n - 1) / 2 else n - 1 end as grp from numbered
  ),
  slotted as (
    select *, (array[2, 3, 2, 1, 3, 2, 1])[grp % 7 + 1] as other_slot from placed
  )
  select (listing).*
  from slotted
  order by grp * 3 + case
    when not partner then other_slot
    when (n - 1) % 2 + 1 >= other_slot then (n - 1) % 2 + 2
    else (n - 1) % 2 + 1
  end
$$;
