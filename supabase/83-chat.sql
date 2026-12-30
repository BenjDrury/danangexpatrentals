-- Chat between a renter and a realtor. One chat per renter and company; every request the renter sends about
-- that company's homes shows up in it.
--
-- A chat belongs to the renter's EMAIL ADDRESS, not to a customer: two customers become one when requests share a
-- phone number, and anyone can type someone else's number into the form. Only the confirmed address opens a chat.
--
-- Realtors reach these tables through our server (Partner Studio, lib/data/chats.ts), which refuses messages with
-- contact details. Renters use the my_chat functions below. Nobody else reads them, except admins.
--
-- Run: node scripts/run/run-sql.mjs supabase/83-chat.sql

begin;

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  renter_email text not null check (renter_email = lower(trim(renter_email)) and renter_email like '%_@_%'),
  estate_company_id uuid not null references public.estate_companies(id) on delete cascade,
  -- What the realtor saw when they wrote first: area, budget, dates. Never a contact detail.
  looking_for text,
  -- Name of the live-update channel. It only ever says "something new", never what.
  topic uuid not null unique default gen_random_uuid(),
  -- For the "stop these messages" link in the renter's emails. Only ever sent to that mailbox.
  stop_token uuid not null unique default gen_random_uuid(),
  last_message_at timestamptz,          -- null: opened by a realtor, nothing sent yet
  renter_read_at timestamptz,
  realtor_read_at timestamptz,
  renter_emailed_at timestamptz,
  realtor_emailed_at timestamptz,
  renter_last_wrote_at timestamptz,
  renter_stopped_at timestamptz,        -- the renter wants no more messages from this realtor
  unique (renter_email, estate_company_id)
);
create index if not exists idx_chats_company on public.chats (estate_company_id, last_message_at desc);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  created_at timestamptz not null default clock_timestamp(),
  sender text not null check (sender in ('renter', 'realtor')),
  user_id uuid references auth.users(id) on delete set null,
  body text not null default '' check (char_length(body) <= 2000),
  apartment_id uuid references public.apartments(id) on delete set null,  -- the home this message is about
  lead_id uuid unique references public.leads(id) on delete cascade       -- set: this is a request, not a typed message
);
create index if not exists idx_chat_messages_chat on public.chat_messages (chat_id, created_at);

-- Renters who want no first messages from realtors at all.
create table if not exists public.chat_optouts (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.chats enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_optouts enable row level security;
revoke all on public.chats, public.chat_messages, public.chat_optouts from anon, authenticated;
grant all on public.chats, public.chat_messages, public.chat_optouts to service_role;
grant select on public.chats, public.chat_messages, public.chat_optouts to authenticated;
drop policy if exists "Admin reads chats" on public.chats;
create policy "Admin reads chats" on public.chats for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admin reads chat messages" on public.chat_messages;
create policy "Admin reads chat messages" on public.chat_messages for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admin reads chat optouts" on public.chat_optouts;
create policy "Admin reads chat optouts" on public.chat_optouts for select to authenticated using ((select public.is_admin()));

/* ---------- after every message ---------- */

create or replace function public.chat_message_added() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_topic uuid;
begin
  update chats set
    last_message_at = greatest(last_message_at, new.created_at),
    -- Whoever writes has seen what came before. A request comes from a form, not from the chat.
    renter_read_at = case when new.sender = 'renter' and new.lead_id is null then new.created_at else renter_read_at end,
    realtor_read_at = case when new.sender = 'realtor' then new.created_at else realtor_read_at end,
    renter_last_wrote_at = case when new.sender = 'renter' then greatest(renter_last_wrote_at, new.created_at) else renter_last_wrote_at end
  where id = new.chat_id returning topic into v_topic;
  -- An empty signal on a channel with an unguessable name. The page then loads the message through the login.
  perform realtime.send('{}'::jsonb, 'new', 'chat:' || v_topic, false);
  return null;
end $$;
drop trigger if exists trg_chat_message_added on public.chat_messages;
create trigger trg_chat_message_added after insert on public.chat_messages
  for each row execute function public.chat_message_added();

/* ---------- opening a chat ---------- */

-- Finds or creates the chat and adds the renter's requests about this company's homes that are not in it yet.
-- Null when the company never signed in: nobody there would read it.
create or replace function public.chat_open(p_email text, p_company uuid, p_looking_for text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_email text := lower(trim(p_email)); v_id uuid;
begin
  if v_email is null or v_email not like '%_@_%' or v_email like '%@wa.danangexpatrentals.com'
     or not exists (select 1 from estate_companies where id = p_company and claimed_at is not null) then
    return null;
  end if;
  insert into chats (renter_email, estate_company_id, looking_for) values (v_email, p_company, p_looking_for)
    on conflict (renter_email, estate_company_id) do update set looking_for = coalesce(excluded.looking_for, chats.looking_for)
    returning id into v_id;
  insert into chat_messages (chat_id, created_at, sender, apartment_id, lead_id)
    select v_id, l.created_at, 'renter', l.apartment_id, l.id
    from leads l join apartments a on a.id = l.apartment_id
    where lower(trim(l.email)) = v_email and a.estate_company_id = p_company
    order by l.created_at
    on conflict (lead_id) do nothing;
  return v_id;
end $$;

-- A new request about a home of a realtor who uses Partner Studio goes into their chat.
create or replace function public.leads_into_chat() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_company uuid;
begin
  select estate_company_id into v_company from apartments where id = new.apartment_id;
  if v_company is not null then
    perform chat_open(new.email, v_company);
    -- Asking about a home of theirs means the renter wants to hear from them again.
    update chats set renter_stopped_at = null
      where renter_email = lower(trim(new.email)) and estate_company_id = v_company and renter_stopped_at is not null;
  end if;
  return null;
exception when others then
  raise warning 'leads_into_chat: %', sqlerrm;  -- the chat must never cost us a request
  return null;
end $$;
drop trigger if exists trg_leads_into_chat on public.leads;
create trigger trg_leads_into_chat after insert on public.leads
  for each row when (new.apartment_id is not null and new.email is not null)
  execute function public.leads_into_chat();

/* ---------- writing ---------- */

-- The one way to add a typed message. Outcome: sent, empty, long, busy (30 in 10 minutes), gone,
-- stopped (the renter wants no messages), wait (3 messages without any answer to a first contact).
create or replace function public.chat_add(p_chat uuid, p_sender text, p_user uuid, p_body text, p_apartment uuid)
returns table (outcome text, message_id uuid)
language plpgsql security definer set search_path = public as $$
declare
  c chats%rowtype;
  v_body text := trim(coalesce(p_body, ''));
  v_home uuid;
  v_id uuid;
begin
  select * into c from chats where id = p_chat for update;
  if not found then return query select 'gone'::text, null::uuid; return; end if;
  select id into v_home from apartments where id = p_apartment and status = 'available';
  if v_body = '' and v_home is null then return query select 'empty'::text, null::uuid; return; end if;
  if char_length(v_body) > 2000 then return query select 'long'::text, null::uuid; return; end if;
  if (select count(*) from chat_messages m where m.chat_id = p_chat and m.sender = p_sender and m.lead_id is null
      and m.created_at > now() - interval '10 minutes') >= 30 then
    return query select 'busy'::text, null::uuid; return;
  end if;
  if p_sender = 'realtor' then
    if c.renter_stopped_at is not null then return query select 'stopped'::text, null::uuid; return; end if;
    if c.renter_last_wrote_at is null then
      if exists (select 1 from chat_optouts o where o.email = c.renter_email) then
        return query select 'stopped'::text, null::uuid; return;
      end if;
      if (select count(*) from chat_messages m where m.chat_id = p_chat) >= 3 then
        return query select 'wait'::text, null::uuid; return;
      end if;
    end if;
  elsif c.renter_stopped_at is not null then
    update chats set renter_stopped_at = null where id = p_chat;  -- writing again opens it again
  end if;
  insert into chat_messages (chat_id, sender, user_id, body, apartment_id)
    values (p_chat, p_sender, p_user, v_body, v_home) returning id into v_id;
  return query select 'sent'::text, v_id;
end $$;

-- Decides whether this message still needs an email, and marks it as sent. At most one email per unread batch,
-- or one a day while it stays unread.
create or replace function public.chat_claim_email(p_message uuid)
returns table (chat_id uuid, recipient text) language plpgsql security definer set search_path = public as $$
declare m chat_messages%rowtype;
begin
  select * into m from chat_messages where id = p_message and lead_id is null and created_at > now() - interval '1 hour';
  if not found then return; end if;
  if m.sender = 'realtor' then
    return query update chats c set renter_emailed_at = now()
      where c.id = m.chat_id and c.renter_stopped_at is null and coalesce(c.renter_read_at, '-infinity') < m.created_at
        and (c.renter_emailed_at is null or c.renter_emailed_at < c.renter_read_at or c.renter_emailed_at < now() - interval '1 day')
      returning c.id, 'renter'::text;
  else
    return query update chats c set realtor_emailed_at = now()
      where c.id = m.chat_id and coalesce(c.realtor_read_at, '-infinity') < m.created_at
        and (c.realtor_emailed_at is null or c.realtor_emailed_at < c.realtor_read_at or c.realtor_emailed_at < now() - interval '1 day')
      returning c.id, 'realtor'::text;
  end if;
end $$;

/* ---------- the signed-in renter ---------- */

-- The confirmed address of the signed-in renter; null for visitors, realtors and admins.
create or replace function public.my_renter_email() returns text
language sql stable security definer set search_path = public as $$
  select lower(trim(u.email)) from auth.users u
  where u.id = auth.uid() and u.email_confirmed_at is not null and u.email <> '' and not public.is_staff()
$$;

create or replace function public.my_chats()
returns table (
  id uuid, topic uuid, company_name text, company_photo text, last_message_at timestamptz, last_body text,
  last_sender text, last_is_request boolean, last_title text, unread integer, stopped boolean, knows_contact boolean
) language sql stable security definer set search_path = public as $$
  select c.id, c.topic, ec.name, pr.photo_url, c.last_message_at, left(m.body, 200), m.sender, m.lead_id is not null, a.title,
    (select count(*)::int from chat_messages x where x.chat_id = c.id and x.sender = 'realtor'
      and x.created_at > coalesce(c.renter_read_at, '-infinity')),
    c.renter_stopped_at is not null,
    -- The realtor sees this renter's contact details in Partner Studio: from a request, or an approved introduction.
    exists (select 1 from chat_messages x where x.chat_id = c.id and x.lead_id is not null)
      or exists (select 1 from renter_intro_requests i join leads l on l.id = i.lead_id
          join leads mine on mine.id = l.id or mine.customer_id = l.customer_id
          where i.estate_company_id = c.estate_company_id and i.approved_at is not null and lower(trim(mine.email)) = c.renter_email)
  from chats c
  join estate_companies ec on ec.id = c.estate_company_id
  left join public_realtors pr on pr.id = c.estate_company_id
  join lateral (select * from chat_messages x where x.chat_id = c.id order by x.created_at desc, x.id limit 1) m on true
  left join apartments a on a.id = m.apartment_id and a.status in ('available', 'reserved', 'rented')
  where c.renter_email = public.my_renter_email()
  order by c.last_message_at desc limit 100
$$;

-- The newest 300 messages, oldest first. Marks the chat as read. Drafts and hidden homes stay unnamed.
create or replace function public.my_chat_messages(p_chat uuid, p_cutoff timestamptz)
returns table (
  id uuid, created_at timestamptz, sender text, body text, is_request boolean,
  budget_range text, move_date text, length_of_stay text,
  apartment_id uuid, title text, public_slug text, main_image text,
  price numeric, price_display text, price_amount numeric, price_currency text, price_usd numeric, price_vnd numeric,
  is_live boolean
) language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from chats c where c.id = p_chat and c.renter_email = public.my_renter_email()) then return; end if;
  update chats c set renter_read_at = clock_timestamp()
    where c.id = p_chat and coalesce(c.renter_read_at, '-infinity') < c.last_message_at;
  return query
    select m.id, m.created_at, m.sender, m.body, m.lead_id is not null, l.budget_range, l.move_date, l.length_of_stay,
      a.id, a.title, a.public_slug, a.main_image, a.price::numeric, a.price_display::text, a.price_amount::numeric,
      a.price_currency::text, a.price_usd::numeric, a.price_vnd::numeric,
      coalesce(a.status = 'available' and a.last_validity_check >= p_cutoff, false)
    from (select * from chat_messages x where x.chat_id = p_chat order by x.created_at desc, x.id limit 300) m
    left join leads l on l.id = m.lead_id
    left join apartments a on a.id = m.apartment_id and a.status in ('available', 'reserved', 'rented')
    order by m.created_at, m.id;
end $$;

create or replace function public.send_my_chat_message(p_chat uuid, p_body text, p_apartment uuid default null)
returns table (outcome text, message_id uuid) language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from chats c where c.id = p_chat and c.renter_email = public.my_renter_email()) then
    return query select 'gone'::text, null::uuid; return;
  end if;
  return query select * from chat_add(p_chat, 'renter', auth.uid(), p_body, p_apartment);
end $$;

create or replace function public.stop_my_chat(p_chat uuid, p_stop boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update chats c set renter_stopped_at = case when p_stop then now() end
    where c.id = p_chat and c.renter_email = public.my_renter_email();
  return found;
end $$;

revoke all on function public.chat_message_added(), public.leads_into_chat(), public.my_renter_email(),
  public.chat_open(text, uuid, text), public.chat_add(uuid, text, uuid, text, uuid), public.chat_claim_email(uuid),
  public.my_chats(), public.my_chat_messages(uuid, timestamptz), public.send_my_chat_message(uuid, text, uuid),
  public.stop_my_chat(uuid, boolean) from public, anon, authenticated;
grant execute on function public.chat_open(text, uuid, text), public.chat_add(uuid, text, uuid, text, uuid),
  public.chat_claim_email(uuid) to service_role;
grant execute on function public.my_chats(), public.my_chat_messages(uuid, timestamptz),
  public.send_my_chat_message(uuid, text, uuid), public.stop_my_chat(uuid, boolean) to authenticated;

/* ---------- requests from before this file ---------- */

-- Requests of the last 60 days get their chat, already read. Sends nothing to anyone.
do $$ declare r record; v_id uuid; begin
  for r in select distinct lower(trim(l.email)) email, a.estate_company_id company
    from leads l join apartments a on a.id = l.apartment_id join estate_companies e on e.id = a.estate_company_id
    where l.created_at > now() - interval '60 days' and l.email like '%_@_%' and e.claimed_at is not null
      and not exists (select 1 from chats c where c.renter_email = lower(trim(l.email)) and c.estate_company_id = a.estate_company_id)
  loop
    v_id := public.chat_open(r.email, r.company);
    update chats set realtor_read_at = clock_timestamp(), renter_read_at = clock_timestamp() where id = v_id;
  end loop;
end $$;

commit;
