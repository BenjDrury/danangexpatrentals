-- Admin to-do list + automatic reply log.
--  * admin_tasks: tasks for the admin. A new lead for a listing automatically gets a
--    "reach out to the realtor" task. Tasks can also be added by hand in the admin app.
--  * log_lead_auto_email(): lets the website log the automatic reply it just emailed to a
--    lead in lead_communications (the website has no admin rights).
-- Run in the Supabase SQL editor.

create table if not exists public.admin_tasks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null default 'custom' check (kind in ('contact_realtor','custom')),
  title text not null,
  notes text,
  lead_id uuid references public.leads(id) on delete cascade,
  apartment_id uuid references public.apartments(id) on delete set null,
  estate_company_id uuid references public.estate_companies(id) on delete set null,
  due_at timestamptz,
  done_at timestamptz
);

-- At most one task of each kind per lead.
create unique index if not exists admin_tasks_one_per_lead_kind
  on public.admin_tasks (lead_id, kind) where lead_id is not null;
create index if not exists idx_admin_tasks_open on public.admin_tasks (done_at, created_at desc);

alter table public.admin_tasks enable row level security;
drop policy if exists "Admin all admin_tasks" on public.admin_tasks;
create policy "Admin all admin_tasks" on public.admin_tasks
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.create_lead_tasks()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_company uuid;
  v_title text;
begin
  if new.apartment_id is not null then
    select a.estate_company_id, a.title into v_company, v_title
      from public.apartments a where a.id = new.apartment_id;
    insert into public.admin_tasks (kind, title, lead_id, apartment_id, estate_company_id)
    values ('contact_realtor', 'Reach out to the realtor: ' || coalesce(v_title, 'listing'),
            new.id, new.apartment_id, v_company)
    on conflict (lead_id, kind) where lead_id is not null do nothing;
  end if;
  return new;
end $$;

drop trigger if exists trg_leads_create_tasks on public.leads;
create trigger trg_leads_create_tasks
  after insert on public.leads
  for each row execute function public.create_lead_tasks();

create or replace function public.log_lead_auto_email(p_lead_id uuid, p_subject text, p_body text)
returns void language plpgsql security definer set search_path = public as $$
begin
  -- Only for a lead that was just created and has no email logged yet.
  if exists (select 1 from public.leads where id = p_lead_id and created_at > now() - interval '15 minutes')
     and not exists (select 1 from public.lead_communications
                     where lead_id = p_lead_id and channel = 'email' and direction = 'outbound') then
    insert into public.lead_communications (lead_id, channel, direction, counterparty, subject, body)
    values (p_lead_id, 'email', 'outbound', 'lead', p_subject, '[Sent automatically]' || E'\n\n' || p_body);
  end if;
end $$;

revoke all on function public.log_lead_auto_email(uuid, text, text) from public;
grant execute on function public.log_lead_auto_email(uuid, text, text) to anon, authenticated;
