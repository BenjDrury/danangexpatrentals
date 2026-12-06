-- Dedup, AI-set attributes, freshness and OpenAI budget for the scrape pipeline.
-- Run after 30-scrape-config.sql.

create extension if not exists pg_trgm;

-- ========== RAW POSTS: dedup + structuring state ==========
alter table public.scrape_raw_posts
  add column if not exists photo_hash text,                       -- 64-bit dHash of first photo, hex
  add column if not exists duplicate_of uuid references public.scrape_raw_posts(id) on delete set null,
  add column if not exists dedupe_reason text,
  add column if not exists structured_at timestamptz,
  add column if not exists structure_note text;                   -- why skipped / error

create index if not exists idx_scrape_raw_posts_phones on public.scrape_raw_posts using gin (phones);
create index if not exists idx_scrape_raw_posts_body_trgm on public.scrape_raw_posts using gin (body gin_trgm_ops);
create index if not exists idx_scrape_raw_posts_photo_hash on public.scrape_raw_posts (photo_hash) where photo_hash is not null;
create index if not exists idx_scrape_raw_posts_todo
  on public.scrape_raw_posts (posted_at desc)
  where structured_at is null and duplicate_of is null;

-- Candidate lookup for duplicates: same phone OR similar text, newest first.
create or replace function public.find_scrape_duplicate_candidates(
  p_post_id text,
  p_body text,
  p_phones text[],
  p_limit int default 15
)
returns table (id uuid, post_id text, apartment_id uuid, photo_hash text, phones text[], sim real)
language sql
stable
as $$
  select r.id, r.post_id, r.apartment_id, r.photo_hash, r.phones, similarity(r.body, p_body) as sim
  from public.scrape_raw_posts r
  where r.post_id <> p_post_id
    and r.duplicate_of is null
    and (
      (cardinality(p_phones) > 0 and r.phones && p_phones)
      or r.body % p_body
    )
  order by (r.phones && p_phones) desc, similarity(r.body, p_body) desc
  limit p_limit;
$$;

-- ========== APARTMENTS: flexible attributes + sighting time ==========
alter table public.apartments
  add column if not exists attributes jsonb not null default '{}'::jsonb,
  add column if not exists source_last_seen_at timestamptz;

create index if not exists idx_apartments_attributes on public.apartments using gin (attributes jsonb_path_ops);

comment on column public.apartments.attributes is
  'AI-set structured facts: booleans (pool, hot_tub, ...), gym (in_building|nearby), distances_m {beach, city_center, ...}, floor, building_name, street. Unknown = key absent.';

-- ========== SETTINGS + RUN LOG: OpenAI controls ==========
alter table public.scrape_settings
  add column if not exists openai_model text not null default 'gpt-4o-mini'
    check (openai_model in ('gpt-4o-mini', 'gpt-4o')),
  add column if not exists max_structure_per_run int not null default 40
    check (max_structure_per_run between 0 and 1000),
  add column if not exists openai_monthly_budget_usd numeric(8,2) not null default 2.00
    check (openai_monthly_budget_usd >= 0),
  add column if not exists auto_structure boolean not null default true;

alter table public.scrape_runs
  add column if not exists openai_cost_usd numeric(9,5) not null default 0,
  add column if not exists structured_count int not null default 0,
  add column if not exists duplicates_count int not null default 0;
