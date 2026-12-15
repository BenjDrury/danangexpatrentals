-- Automatic lead (customer) and realtor statuses. A manual choice can always be made in the inbox;
-- these rules only move a status when something happens.
--
-- Realtor (realtor_status), worked out from the facts, strongest first:
--   logged_in      a partner account linked to the company has signed in (set on sign-in)
--   lost           set by hand; stays until they sign in
--   login_offered  we sent a Partner Studio invite link (…partner.danangexpatrentals.com/invite/…)
--   waiting_reply  our message is the latest in the chat
--   active         their message is the latest in the chat
--
-- Customer (customers.status):
--   open → waiting_realtor   we send a realtor a message that links one of the renter's shortlisted listings
--   waiting_realtor → open   that realtor replies
--   open/waiting → lost      no request or message with the renter for 30 days (run from the inbox)
--   closed/lost → open       the renter sends a new request (55-customers-and-pipeline.sql)
--
-- Automatic changes leave a "Status (auto)" note in the thread. Imported old chats only count their
-- newest message, and none of this can block saving a message or signing in.
-- Run: node scripts/run/run-sql.mjs supabase/56-auto-statuses.sql

create or replace function public.realtor_status_label(s text) returns text
language sql immutable as $$
  select case coalesce(s, 'active')
    when 'active' then 'Active' when 'waiting_reply' then 'Waiting for reply'
    when 'login_offered' then 'Offered platform login' when 'logged_in' then 'Logged into platform'
    when 'lost' then 'Lost' else s end
$$;

create or replace function public.latest_lead_id(p_customer uuid) returns uuid
language sql stable as $$
  select id from public.leads where customer_id = p_customer order by created_at desc limit 1
$$;

create or replace function public.refresh_realtor_status(p_company uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  cur text;
  nxt text;
  last_dir text;
begin
  if p_company is null then return; end if;
  select status into cur from public.realtor_status where estate_company_id = p_company;

  if exists (
    select 1 from public.profiles pr join auth.users u on u.id = pr.id
    where pr.estate_company_id = p_company and u.last_sign_in_at is not null
  ) then
    nxt := 'logged_in';
  elsif cur in ('lost', 'logged_in') then
    return;
  elsif exists (
    select 1 from public.partner_communications
    where estate_company_id = p_company and direction = 'outbound'
      and body ilike '%partner.danangexpatrentals.com/invite/%'
  ) then
    nxt := 'login_offered';
  else
    select direction into last_dir from public.partner_communications
      where estate_company_id = p_company and source <> 'system' and direction in ('inbound', 'outbound')
      order by created_at desc limit 1;
    if last_dir is null then return; end if;
    nxt := case when last_dir = 'outbound' then 'waiting_reply' else 'active' end;
  end if;

  if coalesce(cur, 'active') = nxt then return; end if;
  if nxt = 'active' then
    delete from public.realtor_status where estate_company_id = p_company;
  else
    insert into public.realtor_status (estate_company_id, status, updated_at) values (p_company, nxt, now())
      on conflict (estate_company_id) do update set status = excluded.status, updated_at = now();
  end if;
  -- Reply ping-pong (waiting ↔ active) is visible from the chat itself; only milestones get a note.
  if nxt in ('login_offered', 'logged_in') and exists (
    select 1 from public.partner_communications where estate_company_id = p_company and source <> 'system'
  ) then
    insert into public.partner_communications (estate_company_id, channel, direction, source, body)
      values (p_company, 'note', 'internal', 'system',
              'Status (auto): ' || public.realtor_status_label(cur) || ' → ' || public.realtor_status_label(nxt));
  end if;
end $$;

-- What a new realtor message means for the realtor and for renters waiting on them.
create or replace function public.partner_message_effects() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  r record;
  co_name text;
  lead uuid;
begin
  begin
    if new.source = 'system' or new.estate_company_id is null or new.direction not in ('inbound', 'outbound') then
      return null;
    end if;
    -- Only the newest message counts (an imported chat inserts its history at once).
    if exists (
      select 1 from public.partner_communications
      where estate_company_id = new.estate_company_id and source <> 'system'
        and direction in ('inbound', 'outbound') and created_at > new.created_at
    ) then
      return null;
    end if;

    perform public.refresh_realtor_status(new.estate_company_id);
    select name into co_name from public.estate_companies where id = new.estate_company_id;

    if new.direction = 'outbound' then
      for r in
        select c.id, string_agg(distinct '"' || a.title || '"', ', ') titles
        from public.customer_listings cl
        join public.customers c on c.id = cl.customer_id
        join public.apartments a on a.id = cl.apartment_id
        where a.estate_company_id = new.estate_company_id and c.status = 'open'
          and (new.body ilike '%' || left(a.id::text, 8) || '%'
               or (a.public_slug is not null and new.body ilike '%' || a.public_slug || '%'))
        group by c.id
      loop
        update public.customers set status = 'waiting_realtor', status_changed_at = now() where id = r.id;
        lead := public.latest_lead_id(r.id);
        if lead is not null then
          insert into public.lead_communications (lead_id, channel, direction, counterparty, realtor_name, body)
            values (lead, 'note', 'internal', 'realtor', co_name,
                    'Status (auto): Open → Waiting for realtor. Sent ' || r.titles || ' to ' || coalesce(co_name, 'the realtor') || '.');
        end if;
      end loop;
    else
      for r in
        select distinct c.id
        from public.customer_listings cl
        join public.customers c on c.id = cl.customer_id
        join public.apartments a on a.id = cl.apartment_id
        where a.estate_company_id = new.estate_company_id and c.status = 'waiting_realtor'
      loop
        update public.customers set status = 'open', status_changed_at = now() where id = r.id;
        lead := public.latest_lead_id(r.id);
        if lead is not null then
          insert into public.lead_communications (lead_id, channel, direction, counterparty, realtor_name, body)
            values (lead, 'note', 'internal', 'realtor', co_name,
                    'Status (auto): Waiting for realtor → Open. ' || coalesce(co_name, 'The realtor') || ' replied.');
        end if;
      end loop;
    end if;
  exception when others then
    raise warning 'partner_message_effects: %', sqlerrm;
  end;
  return null;
end $$;

drop trigger if exists trg_partner_message_effects on public.partner_communications;
create trigger trg_partner_message_effects after insert on public.partner_communications
  for each row execute function public.partner_message_effects();

-- Logged into platform: a partner account signs in, or a signed-in account is linked to a company.
create or replace function public.realtor_signed_in() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    perform public.refresh_realtor_status(pr.estate_company_id)
      from public.profiles pr where pr.id = new.id and pr.estate_company_id is not null;
  exception when others then
    raise warning 'realtor_signed_in: %', sqlerrm;
  end;
  return null;
end $$;

drop trigger if exists trg_realtor_signed_in on auth.users;
create trigger trg_realtor_signed_in after update of last_sign_in_at on auth.users
  for each row when (new.last_sign_in_at is distinct from old.last_sign_in_at)
  execute function public.realtor_signed_in();

create or replace function public.profile_company_linked() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    if new.estate_company_id is not null then
      perform public.refresh_realtor_status(new.estate_company_id);
    end if;
  exception when others then
    raise warning 'profile_company_linked: %', sqlerrm;
  end;
  return null;
end $$;

drop trigger if exists trg_profile_company_linked on public.profiles;
create trigger trg_profile_company_linked after insert or update of estate_company_id on public.profiles
  for each row execute function public.profile_company_linked();

-- Renters we have not heard from or written to in p_days become lost. Called when the inbox opens.
create or replace function public.expire_stale_customers(p_days int default 30) returns int
language plpgsql security definer set search_path = public as $$
declare
  r record;
  n int := 0;
  lead uuid;
begin
  if not public.is_admin() then return 0; end if;
  for r in
    select c.id, greatest(
      (select max(created_at) from public.leads where customer_id = c.id),
      (select max(lc.created_at) from public.lead_communications lc join public.leads l on l.id = lc.lead_id
        where l.customer_id = c.id and lc.direction in ('inbound', 'outbound')),
      c.status_changed_at
    ) last_at
    from public.customers c
    where c.status in ('open', 'waiting_realtor')
  loop
    if r.last_at < now() - make_interval(days => p_days) then
      update public.customers set status = 'lost', status_changed_at = now() where id = r.id;
      lead := public.latest_lead_id(r.id);
      if lead is not null then
        insert into public.lead_communications (lead_id, channel, direction, counterparty, body)
          values (lead, 'note', 'internal', 'lead', 'Status (auto): Lost. No activity for ' || p_days || ' days.');
      end if;
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;

revoke all on function public.expire_stale_customers(int) from public, anon;
grant execute on function public.expire_stale_customers(int) to authenticated;
revoke all on function public.refresh_realtor_status(uuid) from public, anon, authenticated;

-- ---------- backfill: apply the rules to what is already there ----------

do $$
declare co uuid;
begin
  for co in
    select distinct estate_company_id from public.partner_communications where estate_company_id is not null
    union
    select distinct estate_company_id from public.profiles where estate_company_id is not null
  loop
    perform public.refresh_realtor_status(co);
  end loop;
end $$;

-- Renters whose listing we forwarded and the realtor has not answered since.
do $$
declare r record; lead uuid;
begin
  for r in
    select c.id, string_agg(distinct '"' || a.title || '"', ', ') titles, string_agg(distinct ec.name, ', ') companies
    from public.customers c
    join public.customer_listings cl on cl.customer_id = c.id
    join public.apartments a on a.id = cl.apartment_id
    join public.estate_companies ec on ec.id = a.estate_company_id
    where c.status = 'open'
      and exists (
        select 1 from public.partner_communications p
        where p.estate_company_id = a.estate_company_id and p.direction = 'outbound'
          and (p.body ilike '%' || left(a.id::text, 8) || '%' or (a.public_slug is not null and p.body ilike '%' || a.public_slug || '%'))
          and not exists (
            select 1 from public.partner_communications q
            where q.estate_company_id = p.estate_company_id and q.direction = 'inbound' and q.created_at > p.created_at
          )
      )
    group by c.id
  loop
    update public.customers set status = 'waiting_realtor', status_changed_at = now() where id = r.id;
    lead := public.latest_lead_id(r.id);
    if lead is not null then
      insert into public.lead_communications (lead_id, channel, direction, counterparty, realtor_name, body)
        values (lead, 'note', 'internal', 'realtor', r.companies,
                'Status (auto): Open → Waiting for realtor. Sent ' || r.titles || ' to ' || r.companies || '.');
    end if;
  end loop;
end $$;
