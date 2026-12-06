-- Hoi An as part of the system: two areas next to Da Nang's. Run after 34-area-boundaries.sql.
-- Rent ranges are left empty on purpose (no verified data yet); fill them in from real listings later.
insert into public.areas (
  id, name, vibe, price_range, who, area_code, canonical_area_name, aliases, district,
  wards_post2025_2025reorg, boundary_notes, centroid_lat, centroid_lon, centroid_note
) values
  (
    'HA-A',
    'Hoi An Old Town & Centre',
    'UNESCO old town, lantern-lit lanes, cafes and heritage houses. Slower pace than Da Nang, tourist-heavy in the middle, quieter just outside it.',
    '',
    'Long-stay travellers, couples, remote workers who want charm over nightlife.',
    'HA-A',
    'Hoi An Old Town & Centre',
    'Hoi An;Old Town;Hoi An Center',
    'Hoi An',
    'Hoi An|Hoi An Dong|Hoi An Tay',
    'Old town, the river and the inland villages (Cam Chau, Cam Thanh, Tra Que side). Split from the beach area by a straight line, so the border is approximate.',
    15.8801, 108.3280, 'estimate; proxy=Japanese Covered Bridge'
  ),
  (
    'HA-B',
    'An Bang & Cam An Beach (Hoi An north coast)',
    'Beach strip north-east of the old town towards Da Nang: beach clubs, villas, homestays. Quieter and more spread out. Roughly 25-35 minutes to An Thuong by scooter or Grab.',
    '',
    'Beach lovers, families wanting a villa or house, people who want to be between Hoi An and Da Nang.',
    'HA-B',
    'An Bang & Cam An Beach (Hoi An north coast)',
    'An Bang;Cam An;Hoi An Beach;Hoi An North Coast',
    'Hoi An',
    'Hoi An|Hoi An Dong|Hoi An Tay',
    'Coastal strip from An Bang through Cam An towards the Da Nang border. Split from the old-town area by a straight line, so the border is approximate.',
    15.9050, 108.3500, 'estimate; proxy=An Bang beach'
  )
on conflict (id) do update set
  name = excluded.name, vibe = excluded.vibe, who = excluded.who, aliases = excluded.aliases,
  district = excluded.district, wards_post2025_2025reorg = excluded.wards_post2025_2025reorg,
  boundary_notes = excluded.boundary_notes, centroid_lat = excluded.centroid_lat,
  centroid_lon = excluded.centroid_lon, centroid_note = excluded.centroid_note;
