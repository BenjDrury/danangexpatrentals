-- Listings of verified partners come first in the public search, within whatever filters and sort are
-- set. "Verified" is the same rule as the "Partner account" tag (public_realtors, 45-verified-sellers.sql).

-- Only ids, and only of companies already shown as partners. Security definer because visitors cannot
-- read estate_companies.
create or replace function public.verified_company_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(id), '{}') from public.estate_companies where claimed_at is not null and show_on_site
$$;

grant execute on function public.verified_company_ids() to anon, authenticated;

-- Same as 61-apartment-browse.sql, plus the first line of "order by".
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
    coalesce(a.estate_company_id = any ((select public.verified_company_ids())::uuid[]), false) desc,
    case when sort = 'recommended' then public.apartment_value_score(a) end desc nulls last,
    case when sort = 'price_asc' then a.price end asc nulls last,
    case when sort = 'price_desc' then a.price end desc nulls last,
    case when sort = 'newest' then coalesce(a.updated_at, a.created_at) end desc nulls last,
    a.created_at desc,
    a.id
$$;
