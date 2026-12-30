-- Every renter a company chats with is a lead in its contacts, with a status. The status moves along by itself at the
-- start (written to, viewing confirmed); the realtor sets the rest. A lead made from a chat never holds the renter's
-- name, email or number. It is called after the home they asked about, or what they look for, until the realtor renames it.
-- Run: node scripts/run/run-sql.mjs supabase/89-leads-in-contacts.sql

begin;

alter table public.partner_contacts
  add column if not exists lead_status text not null default 'new'
    check (lead_status in ('new', 'contacted', 'viewing', 'negotiating', 'done', 'lost')),
  add column if not exists chat_id uuid unique;

-- A contact can only point to a chat of its own company.
create unique index if not exists idx_chats_id_company on public.chats (id, estate_company_id);
alter table public.partner_contacts drop constraint if exists partner_contacts_chat_fkey;
alter table public.partner_contacts add constraint partner_contacts_chat_fkey
  foreign key (chat_id, estate_company_id) references public.chats (id, estate_company_id) on delete cascade;

create or replace function public.chat_lead_name(p_chat uuid) returns text
language sql stable security definer set search_path = public as $$
  select left(coalesce(
    (select nullif(trim(a.title), '') from chat_messages m join apartments a on a.id = m.apartment_id
      where m.chat_id = p_chat and m.lead_id is not null order by m.created_at limit 1),
    (select nullif(trim(looking_for), '') from chats where id = p_chat),
    'Khách thuê'), 100)
$$;
revoke all on function public.chat_lead_name(uuid) from public, anon, authenticated;

create or replace function public.chat_lead_contact() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into partner_contacts (estate_company_id, name, kind, chat_id)
    select c.estate_company_id, chat_lead_name(c.id), 'renter', c.id from chats c where c.id = new.chat_id
    on conflict (chat_id) do nothing;
  update partner_contacts set updated_at = now(), lead_status = case
      when new.viewing_event = 'confirm' then 'viewing'
      when new.sender = 'realtor' then 'contacted'
      else 'new' end
    where chat_id = new.chat_id and (
      (new.viewing_event = 'confirm' and lead_status in ('new', 'contacted'))
      or (new.sender = 'realtor' and lead_status = 'new')
      -- They asked about another home, so they are looking again.
      or (new.lead_id is not null and lead_status in ('done', 'lost')));
  return null;
exception when others then
  raise warning 'chat_lead_contact: %', sqlerrm;  -- must never cost us a message
  return null;
end $$;
revoke all on function public.chat_lead_contact() from public, anon, authenticated;
drop trigger if exists trg_chat_lead_contact on public.chat_messages;
-- A viewing is marked on its message right after the message is stored.
create trigger trg_chat_lead_contact after insert or update of viewing_event on public.chat_messages
  for each row execute function public.chat_lead_contact();

-- Chats from before this file.
insert into public.partner_contacts (estate_company_id, name, kind, chat_id, created_at, lead_status)
  select c.estate_company_id, public.chat_lead_name(c.id), 'renter', c.id, c.created_at,
    case when exists (select 1 from public.chat_viewings v where v.chat_id = c.id and v.status = 'confirmed') then 'viewing'
         when exists (select 1 from public.chat_messages m where m.chat_id = c.id and m.sender = 'realtor') then 'contacted'
         else 'new' end
  from public.chats c where c.last_message_at is not null
  on conflict (chat_id) do nothing;

commit;
