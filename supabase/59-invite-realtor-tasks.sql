-- "Invite realtor" tasks: when a realtor reaches the listing target (the alert email), a task to
-- message them is added for every one we have never messaged. The task card has the first
-- message and an invite-link button. At most one such task per realtor.
-- Run: node scripts/run/run-sql.mjs supabase/59-invite-realtor-tasks.sql

alter table public.admin_tasks drop constraint if exists admin_tasks_kind_check;
alter table public.admin_tasks
  add constraint admin_tasks_kind_check check (kind in ('contact_realtor', 'invite_realtor', 'custom', 'reminder'));

create unique index if not exists admin_tasks_one_invite_per_company
  on public.admin_tasks (estate_company_id) where kind = 'invite_realtor';
