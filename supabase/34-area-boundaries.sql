-- Area outlines for the map (GeoJSON Polygon/MultiPolygon), built from OpenStreetMap ward boundaries.
alter table public.areas
  add column if not exists boundary_geojson jsonb,
  add column if not exists boundary_note text;
