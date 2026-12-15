-- Renter pipeline and realtor pipeline, kept apart from the request and company records.
--
--   customers            one potential renter. Holds only their pipeline status.
--   customer_identities  how we recognise them again: 'e:<email>' or 'p:<phone digits>'.
--   leads.customer_id    every form request (a leads row) belongs to one customer.
--   customer_listings    the listings a customer is considering: from their requests or added by us.
--   realtor_status       where we stand with a realtor (estate company). No row = active, nothing pending.
--
-- New leads get their customer from a trigger, so the public site needs no change.
-- Run in the Supabase SQL editor or: node scripts/run/run-sql.mjs supabase/55-customers-and-pipeline.sql

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'open'
    check (status in ('open', 'waiting_realtor', 'closed', 'lost')),
  status_changed_at timestamptz not null default now()
);

create table if not exists public.customer_identities (
  value text primary key,
  customer_id uuid not null references public.customers(id) on delete cascade
);
create index if not exists idx_customer_identities_customer on public.customer_identities (customer_id);

alter table public.leads
  add column if not exists customer_id uuid references public.customers(id) on delete set null;
create index if not exists idx_leads_customer on public.leads (customer_id, created_at desc);

create table if not exists public.customer_listings (
  customer_id uuid not null references public.customers(id) on delete cascade,
  apartment_id uuid not null references public.apartments(id) on delete cascade,
  source text not null default 'manual' check (source in ('request', 'manual')),
  created_at timestamptz not null default now(),
  primary key (customer_id, apartment_id)
);
create index if not exists idx_customer_listings_apartment on public.customer_listings (apartment_id);

create table if not exists public.realtor_status (
  estate_company_id uuid primary key references public.estate_companies(id) on delete cascade,
  status text not null
    check (status in ('waiting_reply', 'login_offered', 'logged_in', 'lost')),
  updated_at timestamptz not null default now()
);

-- Automatic notes ("lead X is now lost") are written by the app, not by a person.
alter table public.partner_communications drop constraint if exists partner_communications_source_check;
alter table public.partner_communications
  add constraint partner_communications_source_check
  check (source in ('sent', 'opened', 'whatsapp_import', 'system'));

-- ---------- identity matching (same rules as admin-website/lib/contact-identity.ts) ----------

create or replace function public.norm_phone_id(raw text) returns text
language plpgsql immutable as $$
declare d text := regexp_replace(coalesce(raw, ''), '\D', '', 'g');
begin
  if d like '00%' then d := substr(d, 3); end if;
  if d like '0%' and length(d) between 9 and 11 then d := '84' || substr(d, 2); end if;
  if length(d) < 8 then return null; end if;
  return 'p:' || d;
end $$;

-- Finds (or creates) the customer for these contact details. If the details join two customers
-- we already had, they are merged into the older one.
create or replace function public.customer_for(p_email text, p_whatsapp text, p_zalo text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  vals text[];
  ids uuid[];
  cid uuid;
begin
  vals := array_remove(array[
    case when p_email like '%@%' then 'e:' || lower(trim(p_email)) end,
    public.norm_phone_id(p_whatsapp),
    public.norm_phone_id(p_zalo)
  ], null);

  if coalesce(array_length(vals, 1), 0) > 0 then
    select array_agg(distinct customer_id) into ids from public.customer_identities where value = any(vals);
  end if;

  if ids is null then
    insert into public.customers default values returning id into cid;
  else
    select id into cid from public.customers where id = any(ids) order by created_at limit 1;
    if array_length(ids, 1) > 1 then
      update public.leads set customer_id = cid where customer_id = any(ids) and customer_id <> cid;
      update public.customer_identities set customer_id = cid where customer_id = any(ids) and customer_id <> cid;
      insert into public.customer_listings (customer_id, apartment_id, source, created_at)
        select cid, apartment_id, source, created_at from public.customer_listings
        where customer_id = any(ids) and customer_id <> cid
        on conflict do nothing;
      delete from public.customers where id = any(ids) and id <> cid;
    end if;
  end if;

  if coalesce(array_length(vals, 1), 0) > 0 then
    insert into public.customer_identities (value, customer_id)
      select unnest(vals), cid
      on conflict (value) do nothing;
  end if;
  return cid;
end $$;

revoke all on function public.customer_for(text, text, text) from public, anon, authenticated;

create or replace function public.leads_assign_customer() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.customer_id is null then
    new.customer_id := public.customer_for(new.email, new.whatsapp, new.zalo);
  end if;
  -- Someone we had closed or lost asking again is an open customer again.
  update public.customers set status = 'open', status_changed_at = now()
    where id = new.customer_id and status in ('closed', 'lost');
  return new;
end $$;

create or replace function public.leads_shortlist_listing() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.customer_id is not null and new.apartment_id is not null
     and exists (select 1 from public.apartments where id = new.apartment_id) then
    insert into public.customer_listings (customer_id, apartment_id, source)
      values (new.customer_id, new.apartment_id, 'request')
      on conflict do nothing;
  end if;
  return null;
end $$;

drop trigger if exists trg_leads_assign_customer on public.leads;
create trigger trg_leads_assign_customer before insert on public.leads
  for each row execute function public.leads_assign_customer();

drop trigger if exists trg_leads_shortlist_listing on public.leads;
create trigger trg_leads_shortlist_listing after insert on public.leads
  for each row execute function public.leads_shortlist_listing();

-- ---------- backfill existing requests ----------

do $$
declare r record;
begin
  for r in select id, email, whatsapp, zalo from public.leads where customer_id is null order by created_at loop
    update public.leads set customer_id = public.customer_for(r.email, r.whatsapp, r.zalo) where id = r.id;
  end loop;
end $$;

update public.customers c set created_at = f.first_at, status_changed_at = f.first_at
from (select customer_id, min(created_at) first_at from public.leads group by customer_id) f
where f.customer_id = c.id and c.created_at > f.first_at;

insert into public.customer_listings (customer_id, apartment_id, source, created_at)
  select l.customer_id, l.apartment_id, 'request', min(l.created_at)
  from public.leads l
  join public.apartments a on a.id = l.apartment_id
  where l.customer_id is not null
  group by l.customer_id, l.apartment_id
  on conflict do nothing;

-- ---------- access: admin only ----------

alter table public.customers enable row level security;
alter table public.customer_identities enable row level security;
alter table public.customer_listings enable row level security;
alter table public.realtor_status enable row level security;

drop policy if exists "Admin all customers" on public.customers;
create policy "Admin all customers" on public.customers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all customer_identities" on public.customer_identities;
create policy "Admin all customer_identities" on public.customer_identities
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all customer_listings" on public.customer_listings;
create policy "Admin all customer_listings" on public.customer_listings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all realtor_status" on public.realtor_status;
create policy "Admin all realtor_status" on public.realtor_status
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
