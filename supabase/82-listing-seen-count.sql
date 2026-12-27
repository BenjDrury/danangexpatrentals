-- "Seen": how often a listing's card was on screen on the search page, next to view_count and unique_view_count.
-- Admins only, like the other two. The website sends the cards in small groups (/api/track).
-- Run: node scripts/run/run-sql.mjs supabase/82-listing-seen-count.sql

alter table public.apartments add column if not exists seen_count int not null default 0;

create or replace function public.record_listings_seen(p_apartment_ids uuid[])
returns void language sql security definer set search_path = public as $$
  -- Locked in id order, so two visitors who see the same cards never block each other.
  with seen as (
    select id from public.apartments
    where id = any (p_apartment_ids[1:50]) and status = 'available'
    order by id for update
  )
  update public.apartments a set seen_count = a.seen_count + 1 from seen where a.id = seen.id;
$$;
revoke all on function public.record_listings_seen(uuid[]) from public;
grant execute on function public.record_listings_seen(uuid[]) to anon, authenticated;

-- Same as in 70-access-rules.sql, plus seen_count.
create or replace function public.apartments_lock_columns() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user <> 'authenticated' or public.is_admin() then return new; end if;
  if tg_op = 'INSERT' then
    new.id := gen_random_uuid();
    new.view_count := 0;
    new.unique_view_count := 0;
    new.seen_count := 0;
  elsif new.id is distinct from old.id
     or new.estate_company_id is distinct from old.estate_company_id
     or new.view_count is distinct from old.view_count
     or new.unique_view_count is distinct from old.unique_view_count
     or new.seen_count is distinct from old.seen_count then
    raise exception 'Only admins can change this listing field' using errcode = '42501';
  end if;
  return new;
end $$;
