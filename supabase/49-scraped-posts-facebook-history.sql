-- A scraped listing came from a Facebook post: record that post in the listing's
-- Facebook history so Partner Studio does not say "Not posted yet".
-- Run after 26-listing-facebook-posts.sql and 31-scrape-dedupe-attributes.sql.
-- A trigger covers every ingest path; the last statement backfills existing posts.

create or replace function public.record_scraped_facebook_post()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_apartment_id uuid := new.apartment_id;
  v_company_id uuid;
  v_posted_at timestamptz := coalesce(new.posted_at, new.first_seen_at);
  v_group_name text;
begin
  if new.source <> 'facebook' then
    return new;
  end if;

  -- A repost counts for the original listing, but only when the same author posted it.
  if v_apartment_id is null and new.duplicate_of is not null then
    select o.apartment_id into v_apartment_id
    from scrape_raw_posts o
    where o.id = new.duplicate_of and o.author_id = new.author_id;
  end if;
  if v_apartment_id is null then
    return new;
  end if;

  select a.estate_company_id into v_company_id from apartments a where a.id = v_apartment_id;
  if v_company_id is null then
    return new;
  end if;

  -- Includes cleared rows, so history a partner cleared does not come back.
  if exists (
    select 1 from listing_facebook_posts f
    where f.apartment_id = v_apartment_id and f.facebook_post_id = new.post_id
  ) then
    return new;
  end if;

  select s.label into v_group_name
  from scrape_sources s
  where s.group_url like '%/groups/' || new.group_id || '%' and s.label is not null
  limit 1;

  insert into listing_facebook_posts (
    apartment_id, estate_company_id, batch_id, destination, group_name, group_url,
    facebook_post_id, permalink, photo_count, caption_preview, posted_at
  ) values (
    v_apartment_id, v_company_id, new.id, 'group', coalesce(v_group_name, 'Facebook group'),
    'https://www.facebook.com/groups/' || new.group_id,
    new.post_id, new.permalink,
    greatest(coalesce(new.photo_count, jsonb_array_length(new.images)), 0),
    left(new.body, 180), v_posted_at
  );

  -- greatest() ignores nulls, so a newer post made from the Studio is kept.
  update apartments
  set last_facebook_posted_at = greatest(last_facebook_posted_at, v_posted_at),
      last_bumped_at = greatest(last_bumped_at, v_posted_at)
  where id = v_apartment_id;

  return new;
end;
$$;

drop trigger if exists scraped_post_facebook_history on public.scrape_raw_posts;
create trigger scraped_post_facebook_history
  after insert or update of apartment_id, duplicate_of on public.scrape_raw_posts
  for each row execute function public.record_scraped_facebook_post();

-- Backfill: touching apartment_id fires the trigger for already processed posts.
update public.scrape_raw_posts
set apartment_id = apartment_id
where apartment_id is not null or duplicate_of is not null;
