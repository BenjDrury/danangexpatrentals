-- A realtor who has logged in shows their picture without confirming it first: the one they uploaded, else
-- the one our import copied from their own Facebook (file name = the company's facebook_id, so never
-- somebody else's). They can replace it, remove it, or turn off show_on_site.
--
-- Run: node scripts/run/run-sql.mjs supabase/73-show-facebook-picture.sql

begin;

create or replace view public.public_realtors as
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
        order by p.created_at limit 1),
      case when right(c.logo_url, length('/storage/v1/object/public/apartments/scraped/authors/' || c.facebook_id || '.jpg'))
                = '/storage/v1/object/public/apartments/scraped/authors/' || c.facebook_id || '.jpg'
           then c.logo_url end
    )
  end as photo_url
from public.estate_companies c
join public.apartments a on a.estate_company_id = c.id
where a.status is null or a.status = 'available'
group by c.id;

-- Replaces the rule in 71. An import never replaces a picture the realtor uploaded, and once they have
-- logged in it never adds or changes one: what they removed stays removed.
create or replace function public.keep_own_logo() returns trigger
language plpgsql set search_path = public as $$
declare own text := '%/storage/v1/object/public/apartments/' || old.id::text || '/logo-%';
begin
  if new.logo_url is not null and new.logo_url not like own
     and (old.claimed_at is not null or old.logo_url like own) then
    new.logo_url := old.logo_url;
  end if;
  return new;
end;
$$;

commit;
