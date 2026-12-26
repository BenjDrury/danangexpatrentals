-- Area texts: "mm", "sx" and "ss" were placeholders shown on the site, and lists had no commas, so the site split
-- them in the wrong places ("families long, stay remote, workers").
-- Run: node scripts/run/run-sql.mjs supabase/81-area-placeholder-text.sql

update public.areas a set vibe = coalesce(v.vibe, a.vibe), who = v.who
from (values
  ('DN-A', null, 'remote workers, digital nomads, expats'),
  ('DN-B', null, 'expats, families'),
  ('DN-C', null, 'professionals, local lifestyle lovers'),
  ('DN-D', null, 'budget expats, city workers'),
  ('DN-E', null, 'families, long-stay remote workers'),
  ('DN-F', null, 'budget long-term renters'),
  ('DN-G', 'new, residential and close to the river', 'families, long-stay renters'),
  ('DN-H', 'rural, green and quiet', 'people who want space and quiet'),
  ('HA-A', null, 'long-stay couples, remote workers, slow-pace lovers'),
  ('HA-B', null, 'beach lovers, families, villa seekers')
) as v(id, vibe, who)
where a.id = v.id;
