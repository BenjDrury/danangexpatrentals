-- Verified sellers: a company is "claimed" the first time one of its partners opens Partner Studio.
-- Claiming turns on show_on_site, which publishes the seller's own photo and a "Verified seller" tag.
-- Run: node scripts/run/run-sql.mjs supabase/45-verified-sellers.sql

alter table public.estate_companies
  add column if not exists claimed_at timestamptz,
  add column if not exists show_on_site boolean not null default false;

-- Called by Partner Studio. Only a real partner claims (an admin viewing a company does not).
-- Does nothing after the first time, so a partner who turns show_on_site off stays off.
create or replace function public.claim_my_company() returns void
language sql security definer set search_path = public as $$
  update public.estate_companies c
     set claimed_at = now(), show_on_site = true
    from public.profiles p
   where p.id = auth.uid() and p.role = 'partner'
     and c.id = p.estate_company_id and c.claimed_at is null
$$;

revoke execute on function public.claim_my_company() from public, anon;
grant execute on function public.claim_my_company() to authenticated;

-- Partners who already signed in before this existed.
update public.estate_companies c
   set claimed_at = now(), show_on_site = true
 where c.claimed_at is null
   and exists (
     select 1 from public.profiles p
     join auth.users u on u.id = p.id
     where p.estate_company_id = c.id and p.role = 'partner' and u.last_sign_in_at is not null
   );

-- Public view: still contact-free. A picture is published only for claimed + visible sellers, and
-- only if they uploaded it themselves (never a scraped Facebook picture): the company logo from
-- its own upload folder, else a partner's avatar from their own folder.
drop view if exists public.public_realtors;
create view public.public_realtors as
select
  c.id,
  c.name,
  (c.logo_url is not null) as has_logo,
  count(a.id)::int as listing_count,
  (c.claimed_at is not null and c.show_on_site) as verified,
  case when c.claimed_at is not null and c.show_on_site then
    coalesce(
      case when c.logo_url like '%/storage/v1/object/public/apartments/' || c.id::text || '/logo-%'
           then c.logo_url end,
      (select p.avatar_url from public.profiles p
        where p.estate_company_id = c.id and p.role = 'partner'
          and p.avatar_url like '%/storage/v1/object/public/avatars/' || p.id::text || '/%'
        order by p.created_at limit 1)
    )
  end as photo_url
from public.estate_companies c
join public.apartments a on a.estate_company_id = c.id
where a.status is null or a.status = 'available'
group by c.id;

revoke all on public.public_realtors from public, anon, authenticated;
grant select on public.public_realtors to anon, authenticated;
