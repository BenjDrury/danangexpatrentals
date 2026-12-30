-- Viewings in the chat: a realtor suggests up to 3 times, the renter confirms one or declines, either can cancel.
-- Every step is also a chat message, so the other side gets it live and by email like any message.
--
-- Run: node scripts/run/run-sql.mjs supabase/88-chat-viewings.sql

begin;

create table if not exists public.chat_viewings (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  created_at timestamptz not null default now(),
  apartment_id uuid references public.apartments(id) on delete set null,
  times timestamptz[] not null check (cardinality(times) between 1 and 3),
  place text check (char_length(place) <= 200),                 -- where they meet, as the realtor typed it
  status text not null default 'offered' check (status in ('offered', 'confirmed', 'declined', 'cancelled')),
  chosen timestamptz,
  check ((status <> 'confirmed') or (chosen is not null and chosen = any (times)))
);
create index if not exists idx_chat_viewings_chat on public.chat_viewings (chat_id);
alter table public.chat_messages add column if not exists viewing_id uuid references public.chat_viewings(id) on delete set null;
alter table public.chat_messages add column if not exists viewing_event text check (viewing_event in ('offer', 'confirm', 'decline', 'cancel'));
create index if not exists idx_chat_messages_viewing on public.chat_messages (viewing_id) where viewing_id is not null;

alter table public.chat_viewings enable row level security;
revoke all on public.chat_viewings from anon, authenticated;
grant all on public.chat_viewings to service_role;

-- "02/01 17:30", in Da Nang. Reads the same in every language; the pages show it in words.
create or replace function public.viewing_text(p_times timestamptz[]) returns text
language sql stable set search_path = public as $$
  select string_agg(to_char(t at time zone 'Asia/Ho_Chi_Minh', 'DD/MM HH24:MI'), ' · ' order by t) from unnest(p_times) t
$$;

-- A realtor suggests times. The server has checked the login and passes their company; the home must be theirs.
-- Outcome: as chat_add, or times (none, more than 3, in the past or over 90 days away), or many (5 open ones in this chat).
create or replace function public.chat_offer_viewing(p_chat uuid, p_company uuid, p_user uuid, p_apartment uuid, p_times timestamptz[], p_place text)
returns table (outcome text, message_id uuid)
language plpgsql security definer set search_path = public as $$
declare v_times timestamptz[]; v_out text; v_msg uuid; v_id uuid;
begin
  perform 1 from chats c where c.id = p_chat and c.estate_company_id = p_company for update;
  if not found or not exists (select 1 from apartments a where a.id = p_apartment and a.estate_company_id = p_company and a.status = 'available') then
    return query select 'gone'::text, null::uuid; return;
  end if;
  select array_agg(distinct t order by t) into v_times from unnest(p_times) t;
  if v_times is null or cardinality(v_times) > 3 or v_times[1] <= now() or v_times[cardinality(v_times)] > now() + interval '90 days' then
    return query select 'times'::text, null::uuid; return;
  end if;
  if (select count(*) from chat_viewings v where v.chat_id = p_chat and v.status = 'offered' and v.times[cardinality(v.times)] > now()) >= 5 then
    return query select 'many'::text, null::uuid; return;
  end if;
  select a.outcome, a.message_id into v_out, v_msg from chat_add(p_chat, 'realtor', p_user, '📅 ' || viewing_text(v_times), p_apartment) a;
  if v_out = 'sent' then
    insert into chat_viewings (chat_id, apartment_id, times, place) values (p_chat, p_apartment, v_times, nullif(trim(p_place), '')) returning id into v_id;
    update chat_messages m set viewing_id = v_id, viewing_event = 'offer' where m.id = v_msg;
  end if;
  return query select v_out, v_msg;
end $$;

-- One step after the offer. Outcome: as chat_add, or late (that time has passed), or done (someone already answered).
create or replace function public.chat_viewing_step(p_viewing uuid, p_sender text, p_user uuid, p_event text, p_time timestamptz)
returns table (outcome text, message_id uuid)
language plpgsql security definer set search_path = public as $$
declare v chat_viewings%rowtype; v_out text; v_msg uuid;
begin
  select * into v from chat_viewings where id = p_viewing for update;
  if not found then return query select 'gone'::text, null::uuid; return; end if;
  if (p_event in ('confirm', 'decline') and (v.status <> 'offered' or p_sender <> 'renter'))
     or (p_event = 'cancel' and v.status <> 'confirmed' and not (v.status = 'offered' and p_sender = 'realtor')) then
    return query select 'done'::text, null::uuid; return;
  end if;
  if p_event = 'confirm' and (p_time is null or not p_time = any (v.times) or p_time <= now()) then
    return query select 'late'::text, null::uuid; return;
  end if;
  select a.outcome, a.message_id into v_out, v_msg from chat_add(v.chat_id, p_sender, p_user,
    case when p_event = 'confirm' then '✅ ' else '❌ ' end
      || viewing_text(case when p_event = 'confirm' then array[p_time] when v.chosen is not null then array[v.chosen] else v.times end), null) a;
  if v_out = 'sent' then
    update chat_messages m set viewing_id = v.id, viewing_event = p_event where m.id = v_msg;
    update chat_viewings x set chosen = coalesce(case when p_event = 'confirm' then p_time end, x.chosen),
      status = case p_event when 'confirm' then 'confirmed' when 'decline' then 'declined' else 'cancelled' end where x.id = v.id;
  end if;
  return query select v_out, v_msg;
end $$;

-- The signed-in renter confirms a time, declines, or cancels.
create or replace function public.answer_my_viewing(p_viewing uuid, p_event text, p_time timestamptz default null)
returns table (outcome text, message_id uuid)
language plpgsql security definer set search_path = public as $$
begin
  if p_event is null or p_event not in ('confirm', 'decline', 'cancel') or not exists (
    select 1 from chat_viewings v join chats c on c.id = v.chat_id where v.id = p_viewing and c.renter_email = public.my_renter_email()) then
    return query select 'gone'::text, null::uuid; return;
  end if;
  return query select * from chat_viewing_step(p_viewing, 'renter', auth.uid(), p_event, p_time);
end $$;

-- What a message shows about its viewing.
create or replace function public.viewing_json(p_viewing uuid, p_event text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', v.id, 'event', p_event, 'status', v.status, 'times', to_jsonb(v.times), 'chosen', v.chosen, 'place', v.place)
  from chat_viewings v where v.id = p_viewing
$$;

-- The same as in 85-chat-translations.sql, plus the viewing.
drop function if exists public.my_chat_messages(uuid, timestamptz, text);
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
  update chats c set renter_read_at = clock_timestamp()
    where c.id = p_chat and coalesce(c.renter_read_at, '-infinity') < c.last_message_at;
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

-- One confirmed viewing of the signed-in renter, for their calendar.
create or replace function public.my_viewing(p_viewing uuid)
returns table (chat_id uuid, starts_at timestamptz, place text, title text, company_name text)
language sql stable security definer set search_path = public as $$
  select c.id, v.chosen, v.place, a.title, ec.name
  from chat_viewings v join chats c on c.id = v.chat_id join estate_companies ec on ec.id = c.estate_company_id
  left join apartments a on a.id = v.apartment_id and a.status in ('available', 'reserved', 'rented')
  where v.id = p_viewing and v.status = 'confirmed' and c.renter_email = public.my_renter_email()
$$;

revoke all on function public.viewing_text(timestamptz[]), public.viewing_json(uuid, text),
  public.chat_offer_viewing(uuid, uuid, uuid, uuid, timestamptz[], text), public.chat_viewing_step(uuid, text, uuid, text, timestamptz),
  public.answer_my_viewing(uuid, text, timestamptz), public.my_viewing(uuid), public.my_chat_messages(uuid, timestamptz, text)
  from public, anon, authenticated;
grant execute on function public.viewing_text(timestamptz[]), public.viewing_json(uuid, text),
  public.chat_offer_viewing(uuid, uuid, uuid, uuid, timestamptz[], text), public.chat_viewing_step(uuid, text, uuid, text, timestamptz) to service_role;
grant execute on function public.answer_my_viewing(uuid, text, timestamptz), public.my_viewing(uuid),
  public.my_chat_messages(uuid, timestamptz, text) to authenticated;

commit;
