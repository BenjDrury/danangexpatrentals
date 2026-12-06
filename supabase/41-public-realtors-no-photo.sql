-- Scraped profile pictures are personal data: never expose the URL publicly, only whether one exists.
-- The site shows a locked placeholder until the realtor joins and confirms their own picture.
drop view if exists public.public_realtors;
create view public.public_realtors as
select
  c.id,
  c.name,
  (c.logo_url is not null) as has_logo,
  count(a.id)::int as listing_count
from public.estate_companies c
join public.apartments a on a.estate_company_id = c.id
where a.status is null or a.status = 'available'
group by c.id, c.name, c.logo_url;

revoke all on public.public_realtors from public;
grant select on public.public_realtors to anon, authenticated;
