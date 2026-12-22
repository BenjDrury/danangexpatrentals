-- "update_renter" tasks: once the realtors of everything a renter asked about have been messaged, tell
-- the renter so. Until now they only got the automatic email per request.
--   starts   when no "contact_realtor" task of the renter is open any more and at least one realtor was asked
--   closes   when a message we wrote to the renter is logged, by hand, or when the renter is closed or lost
--   again    only when they ask about another listing and that realtor has been messaged too
-- Nudging a realtor a second time does not start one: only the first message about a listing counts.
-- Run: node scripts/run/run-sql.mjs supabase/67-update-renter-tasks.sql

alter table public.admin_tasks drop constraint if exists admin_tasks_kind_check;
alter table public.admin_tasks
  add constraint admin_tasks_kind_check
  check (kind in ('contact_realtor', 'invite_realtor', 'send_access', 'follow_up', 'update_renter', 'custom', 'reminder'));

create unique index if not exists admin_tasks_one_open_update_per_lead
  on public.admin_tasks (lead_id) where kind = 'update_renter' and done_at is null;

-- Listings a renter requested whose realtor we asked, with the first time we did. Runs with the
-- caller's rights, so only admins get rows.
create or replace function public.renter_asked_listings(p_customer uuid)
returns table (apartment_id uuid, title text, estate_company_id uuid, asked_at timestamptz)
language sql stable security invoker set search_path = public as $$
  select x.id, x.title, x.estate_company_id, x.asked_at from (
    select a.id, a.title, a.estate_company_id, least(
      (select min(pc.created_at) from partner_communications pc
        where pc.estate_company_id = a.estate_company_id and pc.direction = 'outbound' and pc.created_at >= r.requested_at
          and (pc.body ilike '%' || left(a.id::text, 8) || '%'
               or (a.public_slug <> '' and pc.body ilike '%' || a.public_slug || '%'))),
      -- Asked some other way (Facebook, phone) and ticked off by hand.
      (select min(t.done_at) from admin_tasks t join leads l on l.id = t.lead_id
        where l.customer_id = p_customer and t.apartment_id = a.id and t.kind = 'contact_realtor'
          and t.done_at is not null and coalesce(t.auto_closed, 'message sent') = 'message sent')
    ) as asked_at
    from (select l.apartment_id, min(l.created_at) as requested_at from leads l
            where l.customer_id = p_customer and l.apartment_id is not null group by l.apartment_id) r
    join apartments a on a.id = r.apartment_id
    left join realtor_status rs on rs.estate_company_id = a.estate_company_id
    where rs.status is distinct from 'lost'
  ) x
  where x.asked_at is not null
  order by x.asked_at
$$;
revoke all on function public.renter_asked_listings(uuid) from public, anon;
grant execute on function public.renter_asked_listings(uuid) to authenticated, service_role;

create or replace function public.sync_renter_update(p_customer uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_status text;
  task uuid;
  last_ask timestamptz;
  last_told timestamptz;
  v_lead uuid;
begin
  if p_customer is null then return; end if;
  select status into v_status from customers where id = p_customer;
  select t.id into task from admin_tasks t join leads l on l.id = t.lead_id
    where l.customer_id = p_customer and t.kind = 'update_renter' and t.done_at is null limit 1;

  if v_status in ('closed', 'lost') then
    update admin_tasks set done_at = now(), auto_closed = 'renter ' || v_status where id = task;
    return;
  end if;

  select max(asked_at) into last_ask from renter_asked_listings(p_customer);
  select max(lc.created_at) into last_told
    from lead_communications lc join leads l on l.id = lc.lead_id
    where l.customer_id = p_customer and lc.direction = 'outbound' and lc.counterparty = 'lead'
      and lc.body not like '[Sent automatically]%';

  if task is not null then
    if last_told >= last_ask then
      update admin_tasks set done_at = now(), auto_closed = 'message sent' where id = task;
    end if;
    return;
  end if;

  if last_ask is null or last_told >= last_ask then return; end if;
  -- Still someone to message first.
  if exists (select 1 from admin_tasks t join leads l on l.id = t.lead_id
             where l.customer_id = p_customer and t.kind = 'contact_realtor' and t.done_at is null) then
    return;
  end if;
  -- Already ticked off for these listings.
  if exists (select 1 from admin_tasks t join leads l on l.id = t.lead_id
             where l.customer_id = p_customer and t.kind = 'update_renter' and t.done_at >= last_ask) then
    return;
  end if;

  select id into v_lead from leads where customer_id = p_customer order by created_at desc limit 1;
  -- Due right away, so the daily email also mentions it if it is still open then.
  insert into admin_tasks (kind, title, lead_id, due_at)
    values ('update_renter', 'Tell the renter you asked the realtors', v_lead, now())
    on conflict do nothing;
end $$;
revoke all on function public.sync_renter_update(uuid) from public, anon, authenticated;

-- One trigger function for the three places that can change the answer. Never blocks the write itself.
create or replace function public.syncs_renter_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    if tg_table_name = 'customers' then
      perform sync_renter_update(new.id);
    else
      perform sync_renter_update((select customer_id from leads where id = new.lead_id));
    end if;
  exception when others then
    raise warning 'syncs_renter_update: %', sqlerrm;
  end;
  return null;
end $$;
revoke all on function public.syncs_renter_update() from public, anon, authenticated;

drop trigger if exists trg_task_syncs_renter_update on public.admin_tasks;
create trigger trg_task_syncs_renter_update after update of done_at on public.admin_tasks
  for each row when (new.kind = 'contact_realtor' and new.done_at is not null and old.done_at is null)
  execute function public.syncs_renter_update();

drop trigger if exists trg_message_syncs_renter_update on public.lead_communications;
create trigger trg_message_syncs_renter_update after insert on public.lead_communications
  for each row when (new.direction = 'outbound' and new.counterparty = 'lead')
  execute function public.syncs_renter_update();

drop trigger if exists trg_customer_syncs_renter_update on public.customers;
create trigger trg_customer_syncs_renter_update after update of status on public.customers
  for each row when (new.status in ('closed', 'lost') and old.status is distinct from new.status)
  execute function public.syncs_renter_update();

-- Renters already waiting.
do $$ declare c record; begin
  for c in select id from public.customers where status not in ('closed', 'lost') loop
    perform public.sync_renter_update(c.id);
  end loop;
end $$;
