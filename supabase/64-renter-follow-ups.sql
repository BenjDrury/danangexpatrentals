-- Follow-up tasks: we asked a realtor about a listing a renter wants, and there is no answer yet.
-- One open "follow_up" task per listing, kept in step with the logged messages:
--   starts   when a message with the listing's link is logged to its realtor while a renter wants it
--   stage    no_reply: due 2 days after our message
--            replied:  they answered but settled nothing, due 3 days later
--            give_up:  still silent 4 days after a follow-up, asks whether to mark the realtor as lost
--   closes   by hand (we got an answer), or when no renter wants the listing any more, or the realtor is lost
-- After closing, only a new message with the link starts another one.
-- Account offers get the same "mark as lost?" step (admin-website/lib/follow-up.ts), so they no longer
-- close by themselves after two messages as in 63.
-- Run: node scripts/run/run-sql.mjs supabase/64-renter-follow-ups.sql

alter table public.admin_tasks drop constraint if exists admin_tasks_kind_check;
alter table public.admin_tasks
  add constraint admin_tasks_kind_check
  check (kind in ('contact_realtor', 'invite_realtor', 'send_access', 'follow_up', 'custom', 'reminder'));

alter table public.admin_tasks add column if not exists stage text
  check (stage in ('no_reply', 'replied', 'give_up'));

create unique index if not exists admin_tasks_one_open_follow_up_per_listing
  on public.admin_tasks (apartment_id) where kind = 'follow_up' and done_at is null;

create or replace function public.sync_follow_up(p_apartment uuid, p_create boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare
  apt record;
  task uuid;
  v_lead uuid;
  since timestamptz;
  first_ask timestamptz;
  last_ask timestamptz;
  last_out timestamptz;
  last_in timestamptz;
  asked_days int;
  v_stage text;
  v_due timestamptz;
  v_title text;
  v_notes text;
begin
  select a.id, a.title, a.public_slug, a.estate_company_id as company, rs.status as realtor
    into apt
    from apartments a left join realtor_status rs on rs.estate_company_id = a.estate_company_id
    where a.id = p_apartment;
  select id into task from admin_tasks
    where apartment_id = p_apartment and kind = 'follow_up' and done_at is null;
  if task is null and not p_create then return; end if;

  -- When a renter who is still looking first wanted it.
  select min(cl.created_at) into since
    from customer_listings cl join customers c on c.id = cl.customer_id
    where cl.apartment_id = p_apartment and c.status not in ('closed', 'lost');

  if since is not null and apt.company is not null and apt.realtor is distinct from 'lost' then
    since := greatest(since, (select max(done_at) from admin_tasks
                              where apartment_id = p_apartment and kind = 'follow_up'));
    select min(created_at), max(created_at) into first_ask, last_ask
      from partner_communications
      where estate_company_id = apt.company and direction = 'outbound' and created_at >= since
        and (body ilike '%' || left(apt.id::text, 8) || '%'
             or (apt.public_slug <> '' and body ilike '%' || apt.public_slug || '%'));
  end if;

  if first_ask is null then
    update admin_tasks set done_at = now(),
        auto_closed = case when apt.realtor = 'lost' then 'realtor lost' else 'no renter wants it any more' end
      where id = task;
    return;
  end if;

  select max(created_at) filter (where direction = 'outbound'), max(created_at) filter (where direction = 'inbound')
    into last_out, last_in
    from partner_communications
    where estate_company_id = apt.company and created_at >= first_ask;

  if last_in > last_ask then
    v_stage := 'replied';
    v_due := greatest(last_in, last_out) + interval '3 days';
    v_title := 'Check back with the realtor: ';
    v_notes := 'They replied on ' || to_char(last_in at time zone 'Asia/Ho_Chi_Minh', 'FMDD Mon')
               || '. If that was a clear answer, mark this done.';
  else
    -- Days, not messages: pressing the WhatsApp button twice is still one try.
    select count(distinct (created_at at time zone 'Asia/Ho_Chi_Minh')::date) into asked_days
      from partner_communications
      where estate_company_id = apt.company and direction = 'outbound'
        and created_at >= greatest(first_ask, last_in)
        and (body ilike '%' || left(apt.id::text, 8) || '%'
             or (apt.public_slug <> '' and body ilike '%' || apt.public_slug || '%'));
    v_stage := case when asked_days >= 2 then 'give_up' else 'no_reply' end;
    v_due := last_out + case when v_stage = 'give_up' then interval '4 days' else interval '2 days' end;
    v_title := case when v_stage = 'give_up' then 'No reply, mark as lost? ' else 'No reply yet: ' end;
    v_notes := 'Asked on ' || asked_days || case when asked_days = 1 then ' day' else ' days' end
               || ', last on ' || to_char(last_ask at time zone 'Asia/Ho_Chi_Minh', 'FMDD Mon') || '. No reply.';
  end if;
  v_title := v_title || coalesce(apt.title, 'listing');

  select l.id into v_lead
    from customer_listings cl join customers c on c.id = cl.customer_id join leads l on l.customer_id = c.id
    where cl.apartment_id = p_apartment and c.status not in ('closed', 'lost')
    order by l.apartment_id is not distinct from p_apartment desc, l.created_at desc limit 1;

  if task is null then
    insert into admin_tasks (kind, stage, title, notes, due_at, lead_id, apartment_id, estate_company_id)
      values ('follow_up', v_stage, v_title, v_notes, v_due, v_lead, p_apartment, apt.company)
      on conflict (apartment_id) where kind = 'follow_up' and done_at is null do nothing;
  else
    update admin_tasks
      set stage = v_stage, title = v_title, notes = v_notes, lead_id = v_lead, estate_company_id = apt.company,
          reminded_at = case when due_at is distinct from v_due then null else reminded_at end, due_at = v_due
      where id = task;
  end if;
end $$;
revoke all on function public.sync_follow_up(uuid, boolean) from public, anon, authenticated;

-- A message to or from a realtor. Never blocks saving the message.
create or replace function public.message_syncs_follow_ups() returns trigger
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  begin
    for r in
      select a.id, new.direction = 'outbound'
          and (new.body ilike '%' || left(a.id::text, 8) || '%'
               or (a.public_slug <> '' and new.body ilike '%' || a.public_slug || '%')) as asks
        from customer_listings cl join apartments a on a.id = cl.apartment_id
        where a.estate_company_id = new.estate_company_id
        group by a.id
    loop
      perform sync_follow_up(r.id, coalesce(r.asks, false));
    end loop;
  exception when others then
    raise warning 'message_syncs_follow_ups: %', sqlerrm;
  end;
  return null;
end $$;
revoke all on function public.message_syncs_follow_ups() from public, anon, authenticated;

drop trigger if exists trg_message_syncs_follow_ups on public.partner_communications;
create trigger trg_message_syncs_follow_ups after insert on public.partner_communications
  for each row when (new.direction <> 'internal' and new.estate_company_id is not null)
  execute function public.message_syncs_follow_ups();

-- As in 63, without closing account offers after two messages.
create or replace function public.message_closes_tasks() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    update public.admin_tasks t set done_at = now(), auto_closed = 'message sent'
      from public.apartments a
      where a.id = t.apartment_id and t.estate_company_id = new.estate_company_id
        and t.kind = 'contact_realtor' and t.done_at is null and new.created_at >= t.created_at
        and (new.body ilike '%' || left(a.id::text, 8) || '%'
             or (a.public_slug <> '' and new.body ilike '%' || a.public_slug || '%'));
  exception when others then
    raise warning 'message_closes_tasks: %', sqlerrm;
  end;
  return null;
end $$;

-- The renter found something, gave up, or dropped the listing; or the realtor is lost.
create or replace function public.status_syncs_follow_ups() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'customers' then
    perform sync_follow_up(apartment_id) from customer_listings where customer_id = new.id;
  elsif tg_table_name = 'customer_listings' then
    perform sync_follow_up(old.apartment_id);
  else
    perform sync_follow_up(apartment_id) from admin_tasks
      where estate_company_id = new.estate_company_id and kind = 'follow_up' and done_at is null;
  end if;
  return null;
end $$;
revoke all on function public.status_syncs_follow_ups() from public, anon, authenticated;

drop trigger if exists trg_customer_syncs_follow_ups on public.customers;
create trigger trg_customer_syncs_follow_ups after update of status on public.customers
  for each row when (old.status is distinct from new.status) execute function public.status_syncs_follow_ups();
drop trigger if exists trg_shortlist_syncs_follow_ups on public.customer_listings;
create trigger trg_shortlist_syncs_follow_ups after delete on public.customer_listings
  for each row execute function public.status_syncs_follow_ups();
drop trigger if exists trg_realtor_lost_syncs_follow_ups on public.realtor_status;
create trigger trg_realtor_lost_syncs_follow_ups after insert or update of status on public.realtor_status
  for each row when (new.status = 'lost') execute function public.status_syncs_follow_ups();

-- ---------- listings already asked about ----------
-- Not the Hoi An garden house: its owner answered and is in direct contact with the renter.
select public.sync_follow_up(apartment_id, true)
  from (select distinct apartment_id from public.customer_listings
        where apartment_id <> '5fa7f4ad-71a1-47a2-b962-acf5ee25d369') x;
