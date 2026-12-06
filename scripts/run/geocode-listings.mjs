#!/usr/bin/env node
/**
 * Give listings a map location (lat/lng + precision). Only touches listings not yet geocoded.
 *   npm run geocode-listings -- --dry-run     # report only
 *   npm run geocode-listings                  # save
 *   npm run geocode-listings -- --redo        # also re-do already geocoded ones
 * Free (OpenStreetMap), about 1 second per distinct street/building.
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { geocodeListing } from "./lib/geocode.mjs";

const scriptsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: join(scriptsDir, ".env") });
config({ path: join(scriptsDir, ".secret.local") });

const dry = process.argv.includes("--dry-run");
const redo = process.argv.includes("--redo");
const supabase = createClient(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const { data: areas } = await supabase.from("areas").select("id, centroid_lat, centroid_lon");
const centre = Object.fromEntries(
  (areas || []).filter((a) => a.centroid_lat != null).map((a) => [a.id, { lat: +a.centroid_lat, lon: +a.centroid_lon }]),
);

let q = supabase.from("apartments").select("id, title, area_id, attributes").limit(1000);
if (!redo) q = q.is("geocoded_at", null);
const { data: apts, error } = await q;
if (error) throw error;

const tally = { building: 0, street: 0, area: 0, skipped: 0 };
for (const a of apts) {
  const c = centre[a.area_id];
  if (!c) { tally.skipped++; continue; }
  const r = await geocodeListing({ building: a.attributes?.building_name, street: a.attributes?.street }, c);
  tally[r.precision]++;
  console.log(`${r.precision.padEnd(8)} ${a.title.slice(0, 60)}`);
  if (!dry) {
    await supabase.from("apartments").update({
      lat: r.lat, lng: r.lng, location_precision: r.precision, geocoded_at: new Date().toISOString(),
    }).eq("id", a.id);
  }
}
console.log(dry ? "Dry run:" : "Saved:", tally);
