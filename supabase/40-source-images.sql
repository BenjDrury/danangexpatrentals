-- Original Facebook photo links, kept until the post proves to be a new listing.
-- Photos are only copied into our storage bucket for new listings, not for every scraped post.
alter table public.scrape_raw_posts add column if not exists source_images text[];
