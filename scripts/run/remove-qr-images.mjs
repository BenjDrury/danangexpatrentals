#!/usr/bin/env node
/**
 * Remove QR-code photos from scraped listings (and their raw posts).
 *   npm run remove-qr-images -- --dry-run   # report only
 *   npm run remove-qr-images                # apply; writes an undo file to tmp_fb/
 * Storage files are left in place; only the listing's image lists change.
 * A listing whose every photo is a QR is left untouched and reported.
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { mkdirSync, writeFileSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
import { hasQrCode } from "./lib/qr.mjs";

const scriptsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: join(scriptsDir, ".env") });
config({ path: join(scriptsDir, ".secret.local") });

const dryRun = process.argv.includes("--dry-run");
const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY");
const supabase = createClient(url, key, { auth: { persistSession: false } });

const cache = new Map();
async function isQr(u) {
  if (!cache.has(u)) {
    cache.set(
      u,
      (async () => {
        try {
          const res = await fetch(u);
          if (!res.ok) return false;
          return await hasQrCode(Buffer.from(await res.arrayBuffer()));
        } catch {
          return false;
        }
      })()
    );
  }
  return cache.get(u);
}

const { data: apts, error } = await supabase
  .from("apartments")
  .select("id, title, main_image, images, source_post_id")
  .not("source_post_id", "is", null);
if (error) throw new Error(error.message);

const undo = [];
let changed = 0, qrPhotos = 0, onlyQr = [];

for (const a of apts) {
  const all = [a.main_image, ...(a.images || [])].filter(Boolean);
  const flags = await Promise.all(all.map(isQr));
  const kept = all.filter((_, i) => !flags[i]);
  const removed = all.length - kept.length;
  if (!removed) continue;
  qrPhotos += removed;
  if (!kept.length) { onlyQr.push({ id: a.id, title: a.title }); continue; }

  changed++;
  console.log(`${dryRun ? "[dry] " : ""}${a.title.slice(0, 60)}: removed ${removed} QR photo(s), ${kept.length} left`);
  undo.push({ id: a.id, main_image: a.main_image, images: a.images, source_post_id: a.source_post_id });
  if (dryRun) continue;

  await supabase.from("apartments").update({ main_image: kept[0], images: kept.slice(1) }).eq("id", a.id);
  const patch = { images: kept };
  if (flags[0]) patch.photo_hash = null; // first photo changed: re-hash lazily
  await supabase.from("scrape_raw_posts").update(patch).eq("post_id", a.source_post_id).eq("source", "facebook");
}

console.log(`\n${apts.length} scraped listings scanned · ${qrPhotos} QR photo(s) found · ${changed} listing(s) ${dryRun ? "would change" : "updated"}`);
if (onlyQr.length) console.log(`Listings whose ONLY photos are QR codes (left unchanged):`, onlyQr);
if (!dryRun && undo.length) {
  mkdirSync(resolve("tmp_fb"), { recursive: true });
  const out = resolve("tmp_fb", `qr-cleanup-${Date.now()}.json`);
  writeFileSync(out, JSON.stringify(undo, null, 1));
  console.log(`Undo data: ${out}`);
}
