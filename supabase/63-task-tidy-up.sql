-- When automatic admin tasks close by themselves. A task you close or reopen by hand stays as you
-- left it until the next event below.
--   contact_realtor (a renter wants a listing)
--     closes when a message with that listing's link is logged to the realtor, when the renter is
--     closed or lost, or when the realtor is lost
--     not added twice while the same renter already has an open one for the same listing
--   invite_realtor (offer a realtor an account)
--     closes when they ask for access, get a link, sign in or are lost, or once we have messaged
--     them twice with no reply
--   send_access (send the login link): see 62-requested-access.sql; also closes when they are lost
--   custom, reminder: only by hand
-- auto_closed says why, for the Done list.
-- Run: node scripts/run/run-sql.mjs supabase/63-task-tidy-up.sql

alter table public.admin_tasks add column if not exists auto_closed text;

create or replace function public.realtor_access_task() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  was text := case when tg_op = 'INSERT' then null else old.status end;
  is_now text := case when tg_op = 'DELETE' then null else new.status end;
  company uuid := case when tg_op = 'DELETE' then old.estate_company_id else new.estate_company_id end;
begin
  if was is not distinct from is_now then return null; end if;
  if is_now = 'requested_access' then
    insert into public.admin_tasks (kind, title, estate_company_id)
      select 'send_access', 'Send login link: ' || coalesce(name, 'realtor'), id
      from public.estate_companies where id = company
      on conflict (estate_company_id) where kind = 'send_access' and done_at is null do nothing;
  elsif was = 'requested_access' then
    update public.admin_tasks
      set done_at = now(),
          auto_closed = case is_now when 'login_offered' then 'login link sent' when 'logged_in' then 'they signed in'
                                    when 'lost' then 'realtor lost' else 'no longer requesting access' end
      where estate_company_id = company and kind = 'send_access' and done_at is null;
  end if;
  if is_now in ('requested_access', 'login_offered', 'logged_in', 'lost') then
    update public.admin_tasks
      set done_at = now(),
          auto_closed = case is_now when 'requested_access' then 'they asked for access' when 'login_offered' then 'login link sent'
                                    when 'logged_in' then 'they signed in' else 'realtor lost' end
      where estate_company_id = company and kind = 'invite_realtor' and done_at is null;
  end if;
  if is_now = 'lost' then
    update public.admin_tasks set done_at = now(), auto_closed = 'realtor lost'
      where estate_company_id = company and kind = 'contact_realtor' and done_at is null;
  end if;
  return null;
end $$;
revoke all on function public.realtor_access_task() from public, anon, authenticated;

-- A message we logged to a realtor. Never blocks saving the message.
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

    update public.admin_tasks t set done_at = now(), auto_closed = 'messaged twice, no reply'
      where t.estate_company_id = new.estate_company_id and t.kind = 'invite_realtor' and t.done_at is null
        and (select count(*) >= 2 and count(*) filter (where direction = 'inbound') = 0
             from public.partner_communications
             where estate_company_id = new.estate_company_id and direction in ('inbound', 'outbound'));
  exception when others then
    raise warning 'message_closes_tasks: %', sqlerrm;
  end;
  return null;
end $$;
revoke all on function public.message_closes_tasks() from public, anon, authenticated;

drop trigger if exists trg_message_closes_tasks on public.partner_communications;
create trigger trg_message_closes_tasks after insert on public.partner_communications
  for each row when (new.direction = 'outbound' and new.estate_company_id is not null)
  execute function public.message_closes_tasks();

create or replace function public.customer_closes_tasks() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.admin_tasks t set done_at = now(), auto_closed = 'renter ' || new.status
    from public.leads l
    where l.id = t.lead_id and l.customer_id = new.id and t.kind = 'contact_realtor' and t.done_at is null;
  return null;
end $$;
revoke all on function public.customer_closes_tasks() from public, anon, authenticated;

drop trigger if exists trg_customer_closes_tasks on public.customers;
create trigger trg_customer_closes_tasks after update of status on public.customers
  for each row when (new.status in ('closed', 'lost') and old.status is distinct from new.status)
  execute function public.customer_closes_tasks();

create or replace function public.create_lead_tasks()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_company uuid;
  v_title text;
begin
  if new.apartment_id is not null and not exists (
    select 1 from public.admin_tasks t join public.leads l on l.id = t.lead_id
    where t.kind = 'contact_realtor' and t.done_at is null
      and t.apartment_id = new.apartment_id and l.customer_id = new.customer_id
  ) then
    select a.estate_company_id, a.title into v_company, v_title
      from public.apartments a where a.id = new.apartment_id;
    insert into public.admin_tasks (kind, title, lead_id, apartment_id, estate_company_id)
    values ('contact_realtor', 'Renter wants: ' || coalesce(v_title, 'listing'),
            new.id, new.apartment_id, v_company)
    on conflict (lead_id) where lead_id is not null and kind = 'contact_realtor' do nothing;
  end if;
  return new;
end $$;

-- ---------- existing tasks: plain names, and the message rule applied once ----------

update public.admin_tasks set title = regexp_replace(title, '^Reach out to the realtor: ', 'Renter wants: ')
  where kind = 'contact_realtor' and title like 'Reach out to the realtor: %';
update public.admin_tasks set title = regexp_replace(title, '^Invite to Partner Studio: ', 'Offer an account: ')
  where kind = 'invite_realtor' and title like 'Invite to Partner Studio: %';

update public.admin_tasks t set done_at = now(), auto_closed = 'message sent'
  from public.apartments a, public.partner_communications p
  where a.id = t.apartment_id and p.estate_company_id = t.estate_company_id
    and t.kind = 'contact_realtor' and t.done_at is null
    and p.direction = 'outbound' and p.created_at >= t.created_at
    and (p.body ilike '%' || left(a.id::text, 8) || '%'
         or (a.public_slug <> '' and p.body ilike '%' || a.public_slug || '%'));
