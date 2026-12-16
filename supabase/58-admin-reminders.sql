-- Reminders: dated admin tasks, optionally tied to a lead ("follow up with Kevin early January").
-- A daily cron in the admin app (/api/cron/reminders) emails the admin once a reminder is due
-- and stamps reminded_at so it is only sent once.
-- Run: node scripts/run/run-sql.mjs supabase/58-admin-reminders.sql

alter table public.admin_tasks drop constraint if exists admin_tasks_kind_check;
alter table public.admin_tasks
  add constraint admin_tasks_kind_check check (kind in ('contact_realtor', 'custom', 'reminder'));

alter table public.admin_tasks add column if not exists reminded_at timestamptz;

-- A lead can have many reminders; only the automatic realtor task stays one per lead.
drop index if exists public.admin_tasks_one_per_lead_kind;
create unique index if not exists admin_tasks_one_realtor_task_per_lead
  on public.admin_tasks (lead_id) where lead_id is not null and kind = 'contact_realtor';

create index if not exists idx_admin_tasks_due
  on public.admin_tasks (due_at) where done_at is null and reminded_at is null and due_at is not null;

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
    on conflict (lead_id) where lead_id is not null and kind = 'contact_realtor' do nothing;
  end if;
  return new;
end $$;
