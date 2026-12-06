-- Public, contact-free view of realtors who have published listings: name, picture, listing count only.
-- estate_companies itself stays staff-only (it holds phone / WhatsApp / email).
create or replace view public.public_realtors as
select
  c.id,
  c.name,
  c.logo_url,
  count(a.id)::int as listing_count
from public.estate_companies c
join public.apartments a on a.estate_company_id = c.id
where a.status is null or a.status = 'available'
group by c.id, c.name, c.logo_url;

revoke all on public.public_realtors from public;
grant select on public.public_realtors to anon, authenticated;
