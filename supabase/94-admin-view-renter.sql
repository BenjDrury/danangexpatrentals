-- An admin can look at the renter pages of the website as one renter: their requests and chats, read-only.
-- The pages use the same functions as the renter, so both see the same thing. Nothing is marked as read, and the
-- functions that write never see the chosen renter.
--
-- Run: node scripts/run/run-sql.mjs supabase/94-admin-view-renter.sql

begin;

-- The renter these pages are about: the signed-in one, or for an admin the one picked in admin_view_renter below.
-- That setting lasts for one call, and only an admin's is looked at.
create or replace function public.my_renter_email() returns text
language sql stable security definer set search_path = public as $$
  select case when public.is_admin() then nullif(current_setting('app.view_as_renter', true), '')
    else (select lower(trim(u.email)) from auth.users u
      where u.id = auth.uid() and u.email_confirmed_at is not null and u.email <> '' and not public.is_staff()) end
$$;

-- As in 88-chat-viewings.sql, but an admin who looks does not mark the chat as read.
create or replace function public.my_chat_messages(p_chat uuid, p_cutoff timestamptz, p_lang text default null)
returns table (
  id uuid, created_at timestamptz, sender text, body text, is_request boolean,
  budget_range text, move_date text, length_of_stay text,
  apartment_id uuid, title text, public_slug text, main_image text,
  price numeric, price_display text, price_amount numeric, price_currency text, price_usd numeric, price_vnd numeric,
  is_live boolean, translation text, viewing jsonb
) language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from chats c where c.id = p_chat and c.renter_email = public.my_renter_email()) then return; end if;
  if not public.is_admin() then
    update chats c set renter_read_at = clock_timestamp()
      where c.id = p_chat and coalesce(c.renter_read_at, '-infinity') < c.last_message_at;
  end if;
  return query
    select m.id, m.created_at, m.sender, m.body, m.lead_id is not null, l.budget_range, l.move_date, l.length_of_stay,
      a.id, a.title, a.public_slug, a.main_image, a.price::numeric, a.price_display::text, a.price_amount::numeric,
      a.price_currency::text, a.price_usd::numeric, a.price_vnd::numeric,
      coalesce(a.status = 'available' and a.last_validity_check >= p_cutoff, false), tr.body, viewing_json(m.viewing_id, m.viewing_event)
    from (select * from chat_messages x where x.chat_id = p_chat order by x.created_at desc, x.id limit 300) m
    left join leads l on l.id = m.lead_id
    left join apartments a on a.id = m.apartment_id and a.status in ('available', 'reserved', 'rented')
    left join chat_translations tr on tr.message_id = m.id and tr.lang = p_lang and m.sender = 'realtor'
    order by m.created_at, m.id;
end $$;

-- As in 70-access-rules.sql, but the renter comes from my_renter_email(), like in the chat.
create or replace function public.my_renter_requests(p_cutoff timestamptz)
returns table (
  id uuid, created_at timestamptz, budget_range text, move_date text, length_of_stay text, area_name text,
  asked_agent boolean, replied boolean, closed boolean,
  apartment_id uuid, title text, public_slug text, main_image text,
  price numeric, price_display text, price_amount numeric, price_currency text, price_usd numeric, price_vnd numeric,
  is_live boolean
) language sql stable security definer set search_path = public as $$
  with me as (
    select public.my_renter_email() as email
  ), mine as (
    select l.* from leads l join me on lower(trim(l.email)) = me.email
    order by l.created_at desc limit 200
  )
  select l.id, l.created_at, l.budget_range, l.move_date, l.length_of_stay,
    coalesce(ar.canonical_area_name, ar.name, l.preferred_area),
    l.apartment_id is not null and exists (
      select 1 from renter_asked_listings(l.customer_id) x where x.apartment_id = l.apartment_id),
    -- Messages are often logged on the newest request of the same person.
    exists (select 1 from lead_communications c join mine m on m.id = c.lead_id
      where c.direction = 'outbound' and c.counterparty = 'lead' and c.created_at >= l.created_at
        and c.body not like '[Sent automatically]%'),
    coalesce(cu.status in ('closed', 'lost'), false),
    l.apartment_id, a.title, a.public_slug, a.main_image,
    a.price::numeric, a.price_display::text, a.price_amount::numeric, a.price_currency, a.price_usd::numeric, a.price_vnd::numeric,
    coalesce((a.status is null or a.status = 'available') and a.last_validity_check >= p_cutoff, false)
  from mine l
  left join apartments a on a.id = l.apartment_id
    and (a.status is null or a.status in ('available', 'reserved', 'rented'))
  left join areas ar on ar.id = coalesce(a.area_id, l.area_id)
  left join customers cu on cu.id = l.customer_id
  order by l.created_at desc
$$;

-- What the renter gets from my_chats, my_chat_messages or my_renter_requests, as a list.
create or replace function public.admin_view_renter(
  p_email text, p_what text, p_cutoff timestamptz default null, p_chat uuid default null, p_lang text default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  perform set_config('app.view_as_renter', lower(trim(p_email)), true);
  if p_what = 'chats' then
    select jsonb_agg(to_jsonb(x)) into v from my_chats() x;
  elsif p_what = 'messages' then
    select jsonb_agg(to_jsonb(x)) into v from my_chat_messages(p_chat, p_cutoff, p_lang) x;
  elsif p_what = 'requests' then
    select jsonb_agg(to_jsonb(x)) into v from my_renter_requests(p_cutoff) x;
  end if;
  perform set_config('app.view_as_renter', '', true);
  return coalesce(v, '[]'::jsonb);
end $$;

-- The renters an admin can pick: everyone who sent a request or has a chat, with the latest first.
create or replace function public.admin_renters()
returns table (email text, last_at timestamptz, requests integer, chats integer, unread integer)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  return query
    with r as (
      select lower(trim(l.email)) e, max(l.created_at) t, count(*)::int n from leads l where l.email like '%_@_%' group by 1
    ), c as (
      select x.renter_email e, max(x.last_message_at) t, count(*)::int n,
        sum((select count(*) from chat_messages m where m.chat_id = x.id and m.sender = 'realtor'
          and m.created_at > coalesce(x.renter_read_at, '-infinity')))::int u
      from chats x group by 1
    )
    select coalesce(r.e, c.e), greatest(r.t, c.t), coalesce(r.n, 0), coalesce(c.n, 0), coalesce(c.u, 0)
    from r full join c on c.e = r.e
    where coalesce(r.e, c.e) not like '%@wa.danangexpatrentals.com'
    order by 2 desc limit 1000;
end $$;

revoke all on function public.admin_view_renter(text, text, timestamptz, uuid, text), public.admin_renters() from public, anon;
grant execute on function public.admin_view_renter(text, text, timestamptz, uuid, text), public.admin_renters() to authenticated;

commit;
