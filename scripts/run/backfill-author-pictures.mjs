#!/usr/bin/env node
/**
 * Give existing companies a logo from the poster's Facebook profile picture, using the
 * items of an earlier Apify run (reading a dataset is free). Only fills empty logo_url.
 *
 *   node scripts/run/backfill-author-pictures.mjs --dataset=<apify dataset id> [--dry-run]
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const scriptsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: join(scriptsDir, ".env") });
config({ path: join(scriptsDir, ".secret.local") });
config({ path: join(scriptsDir, "secrets") });

const args = process.argv.slice(2);
const dataset = args.find((a) => a.startsWith("--dataset="))?.slice(10);
const dry = args.includes("--dry-run");
if (!dataset) throw new Error("--dataset=<id> required");

const supabase = createClient(
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const res = await fetch(
  `https://api.apify.com/v2/datasets/${dataset}/items?clean=true&limit=5000&fields=user`,
  { headers: { Authorization: `Bearer ${process.env.APIFY_TOKEN}` } }
);
if (!res.ok) throw new Error(`Apify ${res.status}`);
const items = await res.json();
const pics = new Map();
for (const it of items) {
  const u = it.user;
  if (u?.id && u.profilePicture) pics.set(String(u.id), u.profilePicture);
}
console.log(`${items.length} items, ${pics.size} authors with a picture`);

let done = 0;
for (const [fbId, url] of pics) {
  const { data: co } = await supabase.from("estate_companies").select("id, name, logo_url").eq("facebook_id", fbId).maybeSingle();
  if (!co || co.logo_url) continue;
  try {
    const r = await fetch(url, { headers: { Referer: "https://www.facebook.com/", "User-Agent": "Mozilla/5.0" } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 1000) throw new Error("too small");
    if (dry) { console.log(`would set logo for ${co.name} (${buf.length}b)`); continue; }
    const path = `scraped/authors/${fbId}.jpg`;
    const up = await supabase.storage.from("apartments").upload(path, buf, { contentType: "image/jpeg", upsert: true });
    if (up.error) throw up.error;
    const publicUrl = supabase.storage.from("apartments").getPublicUrl(path).data.publicUrl;
    await supabase.from("estate_companies").update({ logo_url: publicUrl }).eq("id", co.id);
    done++;
  } catch (e) {
    console.warn(`  ${co.name}: ${e.message}`);
  }
}
console.log(dry ? "dry run" : `logos set: ${done}`);
