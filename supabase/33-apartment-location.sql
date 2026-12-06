-- Per-listing map location. Precision says how far to trust the pin:
--   building: found the named building/complex
--   street:   on the right street, not the exact door (shown as approximate)
--   area:     only the area centre is known (shown as approximate, larger circle)
alter table public.apartments
  add column if not exists lat double precision,
  add column if not exists lng double precision,
  add column if not exists location_precision text
    check (location_precision in ('building', 'street', 'area')),
  add column if not exists geocoded_at timestamptz;

create index if not exists idx_apartments_geocode_todo on public.apartments (created_at) where geocoded_at is null;
