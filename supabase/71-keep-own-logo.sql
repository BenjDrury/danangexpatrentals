-- A picture a realtor uploaded or confirmed (<company id>/logo-…) is never replaced by an imported one.
-- They can still replace it with another of their own, or remove it.
--
-- Run: node scripts/run/run-sql.mjs supabase/71-keep-own-logo.sql

create or replace function public.keep_own_logo() returns trigger
language plpgsql set search_path = public as $$
declare own text := '%/storage/v1/object/public/apartments/' || old.id::text || '/logo-%';
begin
  if old.logo_url like own and new.logo_url is not null and new.logo_url not like own then
    new.logo_url := old.logo_url;
  end if;
  return new;
end;
$$;
revoke execute on function public.keep_own_logo() from public, anon, authenticated;

drop trigger if exists keep_own_logo on public.estate_companies;
create trigger keep_own_logo before update of logo_url on public.estate_companies
  for each row execute function public.keep_own_logo();
