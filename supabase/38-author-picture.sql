-- Durable copy of the poster's profile picture (stored in our bucket at ingest) so it can become the company logo.
alter table public.scrape_raw_posts add column if not exists author_picture text;
