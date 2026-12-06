#!/usr/bin/env node
/**
 * Find and unpublish duplicate listings among existing apartments.
 * Duplicate = same bedrooms + price within 8% + (size equal when both known) + no street/building conflict,
 * AND (first photos look the same OR same street/building; two different accounts need photo + size/place).
 * The listing with the most detail stays public (oldest on ties); the rest are set to draft with a review note (reversible).
 *
 *   node scripts/run/dedupe-listings.mjs            # dry run, prints the clusters
 *   node scripts/run/dedupe-listings.mjs --apply    # unpublish the duplicates
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { hamming } from "./lib/dedupe.mjs";

const scriptsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: join(scriptsDir, ".env") });
config({ path: join(scriptsDir, ".secret.local") });
config({ path: join(scriptsDir, "secrets") });

const apply = process.argv.includes("--apply");
const supabase = createClient(
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const norm = (v) =>
  String(v || "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();

const { data: apts, error } = await supabase
  .from("apartments")
  .select("id, title, area_id, estate_company_id, bedrooms, price_usd, price, size_sqm, attributes, created_at, status")
  .eq("status", "available")
    .limit(5000);
if (error) throw error;

const { data: raws } = await supabase.from("scrape_raw_posts").select("apartment_id, photo_hash").not("apartment_id", "is", null).limit(10000);
const hashOf = new Map((raws || []).map((r) => [r.apartment_id, r.photo_hash]));

function info(a) {
  return (a.size_sqm ? 1 : 0) + (norm(a.attributes?.street) ? 1 : 0) + (norm(a.attributes?.building_name) ? 1 : 0);
}

function same(a, b) {
  if (a.bedrooms !== b.bedrooms) return null;
  const pa = a.price_usd ?? a.price, pb = b.price_usd ?? b.price;
  if (!(pa > 0) || !(pb > 0)) return null;
  if (Math.abs(pa - pb) / Math.max(pa, pb) > 0.08) return null;
  if (a.size_sqm && b.size_sqm && a.size_sqm !== b.size_sqm) return null;
  const sa = norm(a.attributes?.street), sb = norm(b.attributes?.street);
  const ba = norm(a.attributes?.building_name), bb = norm(b.attributes?.building_name);
  // Agencies reuse one banner photo for different units: a clear street/building conflict means different units.
  if ((sa && sb && sa !== sb) || (ba && bb && ba !== bb)) return null;
  const bits = hamming(hashOf.get(a.id), hashOf.get(b.id));
  const photo = bits !== null && bits <= 6;
  const place = (ba && ba === bb) || (sa && sa === sb);
  const sameCompany = a.estate_company_id === b.estate_company_id;
  const sizeKnownEqual = a.size_sqm && b.size_sqm && a.size_sqm === b.size_sqm;
  // Same company: photo or place is enough. Two accounts posting the same unit: photo plus size or place.
  if (sameCompany && photo) return `same photo (${bits} bits)`;
  if (sameCompany && place) return ba && ba === bb ? `same building "${ba}"` : `same street "${sa}"`;
  if (!sameCompany && photo && (sizeKnownEqual || place)) return `cross-posted by two accounts: same photo (${bits} bits) + ${sizeKnownEqual ? a.size_sqm + " sqm" : "same place"}`;
  return null;
}

const toHide = new Map(); // id -> { keep, dup, why }
const sorted = [...apts].sort((x, y) => info(y) - info(x) || String(x.created_at).localeCompare(String(y.created_at)));
for (let i = 0; i < sorted.length; i++) {
  if (toHide.has(sorted[i].id)) continue;
  for (let j = i + 1; j < sorted.length; j++) {
    if (toHide.has(sorted[j].id)) continue;
    const why = same(sorted[i], sorted[j]);
    if (why) toHide.set(sorted[j].id, { keep: sorted[i], dup: sorted[j], why });
  }
}

console.log(`${apts.length} live listings checked · ${toHide.size} duplicates found`);
for (const { keep, dup, why } of [...toHide.values()].slice(0, 40)) {
  console.log(`- ${why}: keep [${keep.area_id}] "${keep.title.slice(0, 45)}" $${keep.price_usd} | hide [${dup.area_id}] "${dup.title.slice(0, 45)}" $${dup.price_usd}`);
}

if (apply && toHide.size) {
  let done = 0;
  for (const { keep, dup, why } of toHide.values()) {
    const review = [...(dup.attributes?.review || []), `duplicate of ${keep.id} (${why})`];
    const { error: e } = await supabase
      .from("apartments")
      .update({ status: "draft", attributes: { ...(dup.attributes || {}), review } })
      .eq("id", dup.id);
    if (e) console.warn(`  failed ${dup.id}: ${e.message}`);
    else done++;
  }
  console.log(`Unpublished ${done} duplicate(s) (set to draft, reversible).`);
} else if (!apply) {
  console.log("Dry run. Re-run with --apply to unpublish the duplicates.");
}
