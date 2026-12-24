-- Renter accounts on the public site: sign in by email link or password and see your own requests.
--
-- A renter account is an auth user with app_metadata.account_type = 'renter' and NO row in profiles.
-- Every staff check (is_staff, is_admin, the RLS and storage policies, both studio apps) reads the role
-- from profiles, so such an account has the same rights as an anonymous visitor plus the function below.
-- Do not add a profiles row for renters, and do not write policies that only say "to authenticated".
--
-- Run: node scripts/run/run-sql.mjs supabase/68-renter-accounts.sql

-- 1. Sign-up stays closed. The one new way in: renter_login_gate (below) hands our server a single-use key
--    for one address, the server passes it in user_metadata when it creates the user, and this trigger uses
--    it up. Someone calling the public sign-up endpoint with another person's address has no key.
create table if not exists public.renter_signup_keys (
  email text primary key,
  key uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);
alter table public.renter_signup_keys enable row level security;
-- no policies on purpose: only the service role and the trigger use it
revoke all on table public.renter_signup_keys from anon, authenticated;

create or replace function public.guard_auth_signup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email is null then
    raise exception 'Sign-up is by invitation only' using errcode = '42501';
  end if;
  if new.raw_user_meta_data ? 'renter_signup_key' then
    delete from public.renter_signup_keys k
      where k.email = lower(new.email) and k.key::text = new.raw_user_meta_data ->> 'renter_signup_key'
        and k.created_at > now() - interval '5 minutes';
    if found then return new; end if;
  end if;
  if exists (select 1 from public.signup_allowlist a where lower(a.email) = lower(new.email))
     or exists (
       select 1 from public.partner_invites i
       where lower(i.email) = lower(new.email) and i.status in ('pending', 'accepted')
     ) then
    return new;
  end if;
  raise exception 'Sign-up is by invitation only' using errcode = '42501';
end;
$$;
revoke execute on function public.guard_auth_signup() from public, anon, authenticated;

-- 2. Every request for a sign-in email, to limit how many we send. Only a hash of the address is kept.
create table if not exists public.renter_login_requests (
  id bigint generated always as identity primary key,
  email_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists renter_login_requests_recent on public.renter_login_requests (created_at desc, email_hash);
alter table public.renter_login_requests enable row level security;
-- no policies on purpose: only the service role uses it
revoke all on table public.renter_login_requests from anon, authenticated;

-- What to do when someone asks for a sign-in email. Service role only: the answer says whether an address
-- is known, so it must never reach the browser.
--   limited  asked too often: 1 per minute and 8 per day for one address, 200 per hour for everyone
--   unknown  no request was ever sent with this address and it has no renter account: send nothing
--   staff    the address belongs to a partner or an admin: never touch that account
--   new      has sent a request, needs an account: comes with the single-use key to create it
--   existing has an account
drop function if exists public.renter_login_gate(text);
create or replace function public.renter_login_gate(p_email text)
returns table (outcome text, signup_key uuid) language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(trim(p_email));
  v_hash text := encode(sha256(convert_to(lower(trim(p_email)), 'UTF8')), 'hex');
  v_user uuid;
  v_renter boolean;
  v_key uuid;
begin
  -- Placeholder logins of WhatsApp-only partners have no mailbox.
  if v_email is null or v_email not like '%_@_%' or v_email like '%@wa.danangexpatrentals.com' then
    return query select 'unknown'::text, null::uuid; return;
  end if;

  perform pg_advisory_xact_lock(hashtext('renter_login_gate'));
  delete from renter_login_requests where created_at < now() - interval '2 days';
  if exists (select 1 from renter_login_requests where email_hash = v_hash and created_at > now() - interval '1 minute')
     or (select count(*) from renter_login_requests where email_hash = v_hash and created_at > now() - interval '1 day') >= 8
     or (select count(*) from renter_login_requests where created_at > now() - interval '1 hour') >= 200 then
    return query select 'limited'::text, null::uuid; return;
  end if;

  select u.id, coalesce(u.raw_app_meta_data ->> 'account_type' = 'renter', false) into v_user, v_renter
    from auth.users u where lower(u.email) = v_email limit 1;
  if v_user is not null and exists (select 1 from profiles where id = v_user and role in ('admin', 'partner')) then
    insert into renter_login_requests (email_hash) values (v_hash);
    return query select 'staff'::text, null::uuid; return;
  end if;
  if not coalesce(v_renter, false) and not exists (select 1 from leads where lower(trim(email)) = v_email) then
    return query select 'unknown'::text, null::uuid; return;
  end if;
  insert into renter_login_requests (email_hash) values (v_hash);
  if v_user is not null then return query select 'existing'::text, null::uuid; return; end if;
  delete from renter_signup_keys where email = v_email or created_at < now() - interval '5 minutes';
  insert into renter_signup_keys (email) values (v_email) returning key into v_key;
  return query select 'new'::text, v_key;
end $$;
revoke all on function public.renter_login_gate(text) from public, anon, authenticated;
grant execute on function public.renter_login_gate(text) to service_role;

-- 3. The signed-in person's own requests. Takes no email: it uses the confirmed address of auth.uid().
--    Leaves out notes, messages, the realtor and anything about the renter's other contact details.
--    p_cutoff is validityPublicCutoffIso() of the public site, as in search_public_apartments.
--    A home is only described if it is or was public; drafts stay unnamed.
create or replace function public.my_renter_requests(p_cutoff timestamptz)
returns table (
  id uuid, created_at timestamptz, budget_range text, move_date text, length_of_stay text, area_name text,
  asked_agent boolean, replied boolean, closed boolean,
  apartment_id uuid, title text, public_slug text, main_image text,
  price numeric, price_display text, price_amount numeric, price_currency text, price_usd numeric, price_vnd numeric,
  is_live boolean
) language sql stable security definer set search_path = public as $$
  with me as (
    select lower(u.email) as email from auth.users u
    where u.id = auth.uid() and u.email_confirmed_at is not null and u.email <> ''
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
revoke all on function public.my_renter_requests(timestamptz) from public, anon;
grant execute on function public.my_renter_requests(timestamptz) to authenticated;
