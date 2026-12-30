-- Weekly Facebook post: which homes go in it and in which groups it was posted. The text itself is written
-- from the live listings when the page opens (admin-website/lib/facebook-post.ts), so it is not stored.
-- The daily job in the admin app makes a new one every 7 days and adds a "facebook_post" task.
-- Run: node scripts/run/run-sql.mjs supabase/86-facebook-posts.sql

begin;

create table if not exists public.facebook_posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  apartment_ids uuid[] not null,
  skipped_ids uuid[] not null default '{}',   -- homes swapped out by hand
  posted_tags text[] not null default '{}'    -- groups it was posted in (their link tag)
);

create index if not exists facebook_posts_recent on public.facebook_posts (created_at desc);

alter table public.facebook_posts enable row level security;
revoke all on table public.facebook_posts from anon, authenticated;
grant select, insert, update, delete on table public.facebook_posts to authenticated;
grant all on table public.facebook_posts to service_role;

drop policy if exists "Admin all facebook_posts" on public.facebook_posts;
create policy "Admin all facebook_posts" on public.facebook_posts
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

alter table public.admin_tasks drop constraint if exists admin_tasks_kind_check;
alter table public.admin_tasks add constraint admin_tasks_kind_check check (kind in
  ('contact_realtor', 'invite_realtor', 'send_access', 'follow_up', 'update_renter', 'custom', 'reminder', 'facebook_post'));

create unique index if not exists admin_tasks_one_open_facebook_post
  on public.admin_tasks (kind) where kind = 'facebook_post' and done_at is null;

commit;
