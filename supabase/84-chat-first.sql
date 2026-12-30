-- Realtors no longer get a renter's contact details with a request when the two can chat (partner-website/lib/data/leads.ts).
-- The renter's chat page now says so. Only requests sent before the change still count as "the realtor has them".
--
-- Run: node scripts/run/run-sql.mjs supabase/84-chat-first.sql

create or replace function public.my_chats()
returns table (
  id uuid, topic uuid, company_name text, company_photo text, last_message_at timestamptz, last_body text,
  last_sender text, last_is_request boolean, last_title text, unread integer, stopped boolean, knows_contact boolean
) language sql stable security definer set search_path = public as $$
  select c.id, c.topic, ec.name, pr.photo_url, c.last_message_at, left(m.body, 200), m.sender, m.lead_id is not null, a.title,
    (select count(*)::int from chat_messages x where x.chat_id = c.id and x.sender = 'realtor'
      and x.created_at > coalesce(c.renter_read_at, '-infinity')),
    c.renter_stopped_at is not null,
    -- The realtor saw this renter's contact details: with a request from before the change, or an approved introduction.
    exists (select 1 from chat_messages x where x.chat_id = c.id and x.lead_id is not null and x.created_at < '2026-12-30 11:45+00')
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
