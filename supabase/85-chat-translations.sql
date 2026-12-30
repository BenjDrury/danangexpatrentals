-- Translations of chat messages, made with OpenAI when someone presses "Translate" (partner-website/lib/chat-translate.ts).
-- Each is saved, so a message is paid for once per language, whoever asks.
--
-- Run: node scripts/run/run-sql.mjs supabase/85-chat-translations.sql

begin;

create table if not exists public.chat_translations (
  message_id uuid not null references public.chat_messages(id) on delete cascade,
  lang text not null check (lang in ('en', 'vi', 'ko', 'ru', 'zh', 'fr', 'de', 'es')),
  body text check (char_length(body) <= 8000),  -- null while it is being made, or when it failed
  attempts integer not null default 1,
  started_at timestamptz not null default now(),
  requested_by uuid references auth.users(id) on delete set null,
  primary key (message_id, lang)
);
create index if not exists idx_chat_translations_person on public.chat_translations (requested_by, started_at);
alter table public.chat_translations enable row level security;
revoke all on public.chat_translations from anon, authenticated;
grant all on public.chat_translations to service_role;

-- Whether this person may have this message translated, and whether that still has to be done. The server passes the
-- signed-in person, and for a realtor their company; without a company the person must be the renter of the chat.
-- Only messages from the other side. Outcome: saved (with the translation), go (translate this text), busy (someone
-- else just asked), limit (100 new ones in 24 hours), failed (2 tries did not work),
-- unavailable (not saved, and the server says there is no money left this month), gone.
create or replace function public.chat_translate_start(p_message uuid, p_lang text, p_user uuid, p_company uuid default null, p_can_pay boolean default true)
returns table (outcome text, body text)
language plpgsql security definer set search_path = public as $$
declare v_body text; v_new boolean; r chat_translations%rowtype;
begin
  select m.body into v_body from chat_messages m join chats c on c.id = m.chat_id
    where m.id = p_message and m.body <> '' and case
      when p_company is not null then c.estate_company_id = p_company and m.sender = 'renter'
      else m.sender = 'realtor' and exists (
        select 1 from auth.users u where u.id = p_user and u.email_confirmed_at is not null and lower(trim(u.email)) = c.renter_email
          and not exists (select 1 from profiles p where p.id = u.id and p.role in ('admin', 'partner')))
      end;
  if v_body is null or p_user is null then return query select 'gone'::text, null::text; return; end if;

  -- One person at a time, so many clicks at once cannot pass the limit together.
  perform pg_advisory_xact_lock(hashtextextended('chat_translate:' || p_user, 0));
  select * into r from chat_translations t where t.message_id = p_message and t.lang = p_lang;
  if r.body is not null then return query select 'saved'::text, r.body; return; end if;
  if not p_can_pay then return query select 'unavailable'::text, null::text; return; end if;
  if (select count(*) from chat_translations t where t.requested_by = p_user and t.started_at > now() - interval '1 day') >= 100 then
    return query select 'limit'::text, null::text; return;
  end if;

  insert into chat_translations as t (message_id, lang, requested_by) values (p_message, p_lang, p_user)
    on conflict (message_id, lang) do nothing;
  v_new := found;
  if not v_new then
    select * into r from chat_translations t where t.message_id = p_message and t.lang = p_lang for update;
    if r.body is not null then return query select 'saved'::text, r.body; return; end if;
    if r.started_at > now() - interval '40 seconds' then return query select 'busy'::text, null::text; return; end if;
    if r.attempts >= 2 then return query select 'failed'::text, null::text; return; end if;
    update chat_translations t set attempts = t.attempts + 1, started_at = now(), requested_by = p_user
      where t.message_id = p_message and t.lang = p_lang;
  end if;
  return query select 'go'::text, v_body;
end $$;

-- What the paid AI calls cost this month, in USD; of one feature, or of all.
create or replace function public.ai_spent_this_month(p_feature text default null) returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce(sum(cost_usd), 0) from ai_usage
  where created_at >= date_trunc('month', now() at time zone 'utc') at time zone 'utc' and (p_feature is null or feature = p_feature)
$$;

-- The same as in 83-chat.sql, plus the saved translation in the language the renter reads.
drop function if exists public.my_chat_messages(uuid, timestamptz);
create or replace function public.my_chat_messages(p_chat uuid, p_cutoff timestamptz, p_lang text default null)
returns table (
  id uuid, created_at timestamptz, sender text, body text, is_request boolean,
  budget_range text, move_date text, length_of_stay text,
  apartment_id uuid, title text, public_slug text, main_image text,
  price numeric, price_display text, price_amount numeric, price_currency text, price_usd numeric, price_vnd numeric,
  is_live boolean, translation text
) language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from chats c where c.id = p_chat and c.renter_email = public.my_renter_email()) then return; end if;
  update chats c set renter_read_at = clock_timestamp()
    where c.id = p_chat and coalesce(c.renter_read_at, '-infinity') < c.last_message_at;
  return query
    select m.id, m.created_at, m.sender, m.body, m.lead_id is not null, l.budget_range, l.move_date, l.length_of_stay,
      a.id, a.title, a.public_slug, a.main_image, a.price::numeric, a.price_display::text, a.price_amount::numeric,
      a.price_currency::text, a.price_usd::numeric, a.price_vnd::numeric,
      coalesce(a.status = 'available' and a.last_validity_check >= p_cutoff, false), tr.body
    from (select * from chat_messages x where x.chat_id = p_chat order by x.created_at desc, x.id limit 300) m
    left join leads l on l.id = m.lead_id
    left join apartments a on a.id = m.apartment_id and a.status in ('available', 'reserved', 'rented')
    left join chat_translations tr on tr.message_id = m.id and tr.lang = p_lang and m.sender = 'realtor'
    order by m.created_at, m.id;
end $$;

revoke all on function public.chat_translate_start(uuid, text, uuid, uuid, boolean), public.ai_spent_this_month(text),
  public.my_chat_messages(uuid, timestamptz, text) from public, anon, authenticated;
grant execute on function public.chat_translate_start(uuid, text, uuid, uuid, boolean), public.ai_spent_this_month(text) to service_role;
grant execute on function public.my_chat_messages(uuid, timestamptz, text) to authenticated;

commit;
