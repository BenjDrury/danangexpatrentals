-- Apify scrape configuration, sources, run log and raw post store.
-- Run after 10-estate-companies and 12-partner-portal (profiles.role).
-- Admin-only: the ingest script uses the service role (bypasses RLS).

-- ========== SETTINGS (single row) ==========
create table if not exists public.scrape_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default false,
  actor text not null default 'nice_dev'
    check (actor in ('nice_dev', 'thedoor', 'memo23')),
  interval_days int not null default 2 check (interval_days between 1 and 30),
  posted_after_days int not null default 14 check (posted_after_days between 1 and 365),
  only_new boolean not null default true,
  expand_albums boolean not null default true,
  max_posts_per_run int not null default 100 check (max_posts_per_run between 1 and 5000),
  max_posts_read_per_group int not null default 300 check (max_posts_read_per_group between 1 and 20000),
  max_cost_per_run_usd numeric(7,2) not null default 0.50 check (max_cost_per_run_usd >= 0.05),
  monthly_budget_usd numeric(8,2) not null default 5.00 check (monthly_budget_usd >= 0),
  target_listings_per_company int not null default 10 check (target_listings_per_company between 1 and 100),
  updated_at timestamptz not null default now()
);

insert into public.scrape_settings (id) values (1) on conflict (id) do nothing;

-- ========== SOURCES (which group, optionally which author) ==========
create table if not exists public.scrape_sources (
  id uuid primary key default gen_random_uuid(),
  group_url text not null check (length(trim(group_url)) > 0),
  author_facebook_id text,            -- null = every author in the group
  label text,
  estate_company_id uuid references public.estate_companies(id) on delete set null,
  enabled boolean not null default true,
  last_run_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_scrape_sources_unique
  on public.scrape_sources (lower(group_url), coalesce(author_facebook_id, ''));

-- ========== RUN LOG (also the source of truth for monthly spend) ==========
create table if not exists public.scrape_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  actor text not null,
  status text not null default 'running'
    check (status in ('running', 'succeeded', 'failed', 'skipped')),
  apify_run_id text,
  posts_fetched int not null default 0,
  posts_new int not null default 0,
  cost_usd numeric(9,4) not null default 0,
  max_cost_usd numeric(9,4),
  note text,
  error text
);

create index if not exists idx_scrape_runs_started on public.scrape_runs (started_at desc);

-- ========== RAW POSTS (hard dedup key = source + post_id) ==========
create table if not exists public.scrape_raw_posts (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'facebook',
  post_id text not null,
  permalink text,
  group_id text,
  author_id text,
  author_name text,
  author_url text,
  body text,
  posted_at timestamptz,
  images jsonb not null default '[]'::jsonb,   -- stored (durable) image URLs
  photo_count int,                              -- count Facebook reports, may exceed images
  phones text[] not null default '{}',          -- normalised E.164
  emails text[] not null default '{}',
  estate_company_id uuid references public.estate_companies(id) on delete set null,
  apartment_id uuid references public.apartments(id) on delete set null,
  run_id uuid references public.scrape_runs(id) on delete set null,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (source, post_id)
);

create index if not exists idx_scrape_raw_posts_author on public.scrape_raw_posts (author_id);
create index if not exists idx_scrape_raw_posts_company on public.scrape_raw_posts (estate_company_id);
create index if not exists idx_scrape_raw_posts_unprocessed
  on public.scrape_raw_posts (first_seen_at) where apartment_id is null;

-- ========== RLS: admins only ==========
alter table public.scrape_settings enable row level security;
alter table public.scrape_sources enable row level security;
alter table public.scrape_runs enable row level security;
alter table public.scrape_raw_posts enable row level security;

do $$
declare t text;
begin
  foreach t in array array['scrape_settings', 'scrape_sources', 'scrape_runs', 'scrape_raw_posts']
  loop
    execute format('drop policy if exists "Admin all %1$s" on public.%1$s', t);
    execute format(
      'create policy "Admin all %1$s" on public.%1$s for all to authenticated
         using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = ''admin''))
         with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = ''admin''))',
      t
    );
  end loop;
end $$;
