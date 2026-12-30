-- A realtor who writes to a renter first can send one message. The next one has to wait for the renter's answer.
-- (It was 3, see 83-chat.sql.) Requests about the realtor's own homes count as the renter writing first.
--
-- Run: node scripts/run/run-sql.mjs supabase/90-one-first-message.sql

-- The one way to add a typed message. Outcome: sent, empty, long, busy (30 in 10 minutes), gone,
-- stopped (the renter wants no messages), wait (a first contact without any answer yet).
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
      if exists (select 1 from chat_messages m where m.chat_id = p_chat) then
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
