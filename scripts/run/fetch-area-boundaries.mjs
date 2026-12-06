#!/usr/bin/env node
/**
 * Build map outlines for each area from OpenStreetMap ward boundaries (free, ~1 request/second).
 *   node scripts/run/fetch-area-boundaries.mjs [--dry-run]
 * An area = union of the (post-2025) wards listed in areas.wards_post2025_2025reorg.
 * Wards shared by two areas (Ngu Hanh Son holds both An Thuong/My An and FPT City/Hoa Hai)
 * are split along the line halfway between the two area centres, so outlines are approximate.
 * Areas with no matching ward (rural Hoa Vang) are left without an outline.
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import union from "@turf/union";
import intersect from "@turf/intersect";
import { featureCollection, polygon } from "@turf/helpers";

const scriptsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: join(scriptsDir, ".env") });
config({ path: join(scriptsDir, ".secret.local") });
const dry = process.argv.includes("--dry-run");
const supabase = createClient(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

// Data uses ASCII ward names; OSM wants Vietnamese spelling.
const VI = {
  "Ngu Hanh Son": "Ngũ Hành Sơn", "Hoa Xuan": "Hòa Xuân", "Cam Le": "Cẩm Lệ", "Thanh Khe": "Thanh Khê",
  "An Khe": "An Khê", "An Hai": "An Hải", "Hai Chau": "Hải Châu", "Hoa Cuong": "Hòa Cường",
  "Hai Van": "Hải Vân", "Hoa Khanh": "Hòa Khánh", "Lien Chieu": "Liên Chiểu",
  "Hoi An": "Hội An", "Hoi An Dong": "Hội An Đông", "Hoi An Tay": "Hội An Tây",
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wardCache = new Map();

async function wardPolygon(ascii) {
  if (wardCache.has(ascii)) return wardCache.get(ascii);
  const vi = VI[ascii];
  let feature = null;
  if (vi) {
    await sleep(1100);
    const u = `https://nominatim.openstreetmap.org/search?format=jsonv2&polygon_geojson=1&polygon_threshold=0.0002&limit=5&countrycodes=vn&q=${encodeURIComponent(`Phường ${vi}, Đà Nẵng`)}`;
    const res = await (await fetch(u, { headers: { "User-Agent": "area-boundaries/1.0" } })).json();
    const hit = res.find((r) => r.type === "administrative" && /Polygon/.test(r.geojson?.type));
    if (hit) feature = { type: "Feature", properties: {}, geometry: hit.geojson };
  }
  wardCache.set(ascii, feature);
  return feature;
}

/** Keep the part of `feature` closer to `mine` than to `other` (perpendicular bisector). */
function halfOf(feature, mine, other) {
  const mx = (mine.lon + other.lon) / 2, my = (mine.lat + other.lat) / 2;
  // direction from mine -> other, then build a big box on mine's side of the bisector
  const dx = other.lon - mine.lon, dy = other.lat - mine.lat;
  const len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len; // unit toward other
  const px = -uy, py = ux; // perpendicular
  const B = 1; // ~100 km, bigger than the city
  const c = (a, b) => [mx + a * ux + b * px, my + a * uy + b * py];
  const box = polygon([[c(0, -B), c(0, B), c(-B, B), c(-B, -B), c(0, -B)]]);
  return intersect(featureCollection([feature, box]));
}

const { data: areas, error } = await supabase
  .from("areas")
  .select("id, name, centroid_lat, centroid_lon, wards_post2025_2025reorg");
if (error) throw error;
const centre = Object.fromEntries(areas.map((a) => [a.id, { lat: +a.centroid_lat, lon: +a.centroid_lon }]));

// which areas share each ward
const sharing = {};
for (const a of areas) for (const w of String(a.wards_post2025_2025reorg || "").split("|").map((s) => s.trim()).filter(Boolean)) (sharing[w] ??= []).push(a.id);

for (const a of areas) {
  const wards = String(a.wards_post2025_2025reorg || "").split("|").map((s) => s.trim()).filter(Boolean);
  let merged = null;
  const used = [];
  for (const w of wards) {
    let f = await wardPolygon(w);
    if (!f) continue;
    const others = (sharing[w] || []).filter((id) => id !== a.id);
    for (const o of others) f = halfOf(f, centre[a.id], centre[o]) ?? f;
    used.push(w + (others.length ? " (split)" : ""));
    merged = merged ? union(featureCollection([merged, f])) : f;
  }
  if (!merged) {
    console.log(`${a.id} ${a.name}: no outline (no matching wards)`);
    continue;
  }
  console.log(`${a.id} ${a.name}: ${merged.geometry.type} from ${used.join(", ")}`);
  if (!dry) {
    await supabase.from("areas").update({
      boundary_geojson: merged.geometry,
      boundary_note: "Approximate: built from OpenStreetMap ward boundaries (" + used.join(", ") + ").",
    }).eq("id", a.id);
  }
}
