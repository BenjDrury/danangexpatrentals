-- "Requested access": a realtor said yes to a Partner Studio login. Set by hand in the inbox.
--   set        a "send_access" task appears to send them their login link; an open "invite_realtor"
--              task for them is closed, because they already said yes
--   link sent  the status moves to login_offered by itself and the task is closed
--   any other  status chosen by hand, or a sign-in, closes the task too
-- Other messages in the chat do not change the status while the realtor is waiting for the link.
-- Run: node scripts/run/run-sql.mjs supabase/62-requested-access.sql

alter table public.realtor_status drop constraint if exists realtor_status_status_check;
alter table public.realtor_status
  add constraint realtor_status_status_check
  check (status in ('waiting_reply', 'requested_access', 'login_offered', 'logged_in', 'lost'));

alter table public.admin_tasks drop constraint if exists admin_tasks_kind_check;
alter table public.admin_tasks
  add constraint admin_tasks_kind_check
  check (kind in ('contact_realtor', 'invite_realtor', 'send_access', 'custom', 'reminder'));

-- One open task per realtor; a realtor can ask again later (a lost link, for example).
create unique index if not exists admin_tasks_one_open_access_per_company
  on public.admin_tasks (estate_company_id) where kind = 'send_access' and done_at is null;

create or replace function public.realtor_status_label(s text) returns text
language sql immutable as $$
  select case coalesce(s, 'active')
    when 'active' then 'Active' when 'waiting_reply' then 'Waiting for reply'
    when 'requested_access' then 'Requested access'
    when 'login_offered' then 'Offered platform login' when 'logged_in' then 'Logged into platform'
    when 'lost' then 'Lost' else s end
$$;

-- Same rules as 56-auto-statuses.sql, plus the requested_access branch.
create or replace function public.refresh_realtor_status(p_company uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  cur text;
  cur_since timestamptz;
  nxt text;
  last_dir text;
begin
  if p_company is null then return; end if;
  select status, updated_at into cur, cur_since from public.realtor_status where estate_company_id = p_company;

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
      -- A link sent before they asked does not answer the request.
      and (cur is distinct from 'requested_access' or created_at >= cur_since)
  ) then
    nxt := 'login_offered';
  elsif cur = 'requested_access' then
    return;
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
revoke all on function public.refresh_realtor_status(uuid) from public, anon, authenticated;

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
    update public.admin_tasks set done_at = now()
      where estate_company_id = company and kind = 'invite_realtor' and done_at is null;
  elsif was = 'requested_access' then
    update public.admin_tasks set done_at = now()
      where estate_company_id = company and kind = 'send_access' and done_at is null;
  end if;
  return null;
end $$;
revoke all on function public.realtor_access_task() from public, anon, authenticated;

drop trigger if exists trg_realtor_access_task on public.realtor_status;
create trigger trg_realtor_access_task after insert or update or delete on public.realtor_status
  for each row execute function public.realtor_access_task();
