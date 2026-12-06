/**
 * Read-only test: how well does OpenStreetMap (Nominatim) find our scraped listings?
 * Tries building name, then street, and reports the precision reached. Writes nothing.
 * Usage: node scripts/run/geocode-test.mjs
 * Sends only street/building names plus "Da Nang, Vietnam" (1 request per second).
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const scriptsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: join(scriptsDir, ".env") });
config({ path: join(scriptsDir, ".secret.local") });
const supabase = createClient(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const BOX = { latMin: 15.80, latMax: 16.30, lonMin: 107.95, lonMax: 108.45 };
const inBox = (r) => +r.lat >= BOX.latMin && +r.lat <= BOX.latMax && +r.lon >= BOX.lonMin && +r.lon <= BOX.lonMax;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cache = new Map();

const km = (lat1, lon1, lat2, lon2) => {
  const r = Math.PI / 180, dy = (lat2 - lat1) * r, dx = (lon2 - lon1) * r * Math.cos(lat1 * r);
  return 6371 * Math.hypot(dx, dy);
};
const MAX_KM = 4; // a hit farther than this from the area centre is a same-named street elsewhere

async function search(q, near) {
  const key = q + "|" + (near ? near.lat : "");
  if (cache.has(key)) return cache.get(key);
  await sleep(1100);
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&countrycodes=vn&viewbox=${BOX.lonMin},${BOX.latMax},${BOX.lonMax},${BOX.latMin}&bounded=1&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { "User-Agent": "geocode-test/0.1" } });
  let hits = res.ok ? (await res.json()).filter(inBox) : [];
  if (near) {
    hits = hits
      .map((h) => ({ h, d: km(near.lat, near.lon, +h.lat, +h.lon) }))
      .filter((x) => x.d <= MAX_KM)
      .sort((a, b) => a.d - b.d)
      .map((x) => x.h);
  }
  const hit = hits[0] ?? null;
  cache.set(key, hit);
  return hit;
}

const { data: apts, error } = await supabase
  .from("apartments")
  .select("id, title, area_id, attributes")
  .not("source_post_id", "is", null);
if (error) throw error;
const { data: areas } = await supabase.from("areas").select("id, name, centroid_lat, centroid_lon");
const areaName = Object.fromEntries((areas || []).map((a) => [a.id, a.name]));
const areaPt = Object.fromEntries((areas || []).map((a) => [a.id, { lat: +a.centroid_lat, lon: +a.centroid_lon }]));

const tally = { building: 0, street: 0, area: 0 };
for (const a of apts) {
  const b = a.attributes?.building_name;
  const s = a.attributes?.street;
  const area = areaName[a.area_id] || "";
  const near = areaPt[a.area_id];
  let level = "area";
  let found = "";
  if (b) {
    const h = await search(`${b}, Da Nang, Vietnam`, near);
    if (h && ["building", "apartments", "residential", "yes", "hotel", "house"].includes(h.type)) { level = "building"; found = h.display_name; }
  }
  if (level === "area" && s) {
    const h = await search(`${s}, Da Nang, Vietnam`, near);
    if (h) { level = "street"; found = h.display_name; }
  }
  tally[level]++;
  console.log(`${level.padEnd(8)} | ${a.title.slice(0, 45).padEnd(45)} | b=${b || "-"} | s=${s || "-"} | ${found.slice(0, 70)}`);
}
console.log("\n", tally, "of", apts.length);
