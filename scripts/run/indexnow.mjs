#!/usr/bin/env node
/**
 * Tells Bing and the other IndexNow engines which public pages are new, changed or removed since the last run.
 * Google does not use IndexNow; it reads the sitemap.
 *
 *   node scripts/run/indexnow.mjs           show what would be sent
 *   node scripts/run/indexnow.mjs --send    send it
 *   ... --accept-drop                       go on although many pages disappeared at once
 *
 * - Pages come from the live sitemap, so nothing private can be sent. Only addresses are sent, never content.
 * - It needs no secrets.
 * - The first run only remembers what exists: IndexNow asks sites not to send old pages.
 * - What we remember is in .indexnow-state.json. If sending fails it is not updated, so the next run tries again.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { parseEnv } from "node:util";

const SITE = "https://danangexpatrentals.com";
/** Public on purpose: search engines read the same value from website/public/<key>.txt to check it is us. */
const KEY = "56fe7133f5ad5fdd83d1a0e1f9312060";
const STATE_FILE = process.env.INDEXNOW_STATE ?? ".indexnow-state.json";
/** Stop when more than this share of pages is gone at once: more likely a fault than real removals. */
const MAX_DROP = 0.3;

/** What a visitor sees on a listing. Dates are left out: a repost without other changes is not a change. */
const LISTING_FIELDS = [
  "title", "description", "price", "price_amount", "price_currency", "bedrooms", "bathrooms", "size_sqm", "features",
  "available_from", "min_lease_months", "property_type", "deposit_months", "agency_fee_months", "utilities_included",
];

/**
 * Compares two { url: fingerprint } lists. A page without a fingerprint in either list is only new or removed, never
 * changed (null means we could not tell).
 */
export function diff(before, now) {
  return {
    added: Object.keys(now).filter((u) => !(u in before)),
    changed: Object.keys(now).filter((u) => before[u] && now[u] && before[u] !== now[u]),
    removed: Object.keys(before).filter((u) => !(u in now)),
  };
}

/** The date of a page whose text we edit ("2026-12-26"). Pages fed by listings have a time too and change daily. */
export const pageFingerprint = (lastmod) => (/^\d{4}-\d{2}-\d{2}$/.test(lastmod ?? "") ? lastmod : null);

export const listingFingerprint = (row) =>
  createHash("sha256").update(JSON.stringify([LISTING_FIELDS.map((f) => row[f] ?? null), row.images?.length ?? 0])).digest("hex").slice(0, 16);

export function parseSitemap(xml) {
  const text = (block, tag) => block.match(new RegExp(`<${tag}>([^<]*)</${tag}>`))?.[1].replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  return [...xml.matchAll(/<(url|sitemap)>(.*?)<\/\1>/gs)].map(([, , b]) => ({ url: text(b, "loc"), lastmod: text(b, "lastmod") }));
}

/** Listing addresses are the stored one, or "<title>-<first 8 characters of the id>" (apartmentPath in website/lib/area-utils.ts). */
export function findListing(url, listings) {
  const slug = url.split("/apartments/")[1];
  return slug ? listings.get(slug) ?? listings.get(slug.slice(-8)) : undefined;
}

async function get(url, options) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`${new URL(url).pathname} answered ${res.status}`);
  return res;
}

async function readSitemap() {
  const files = parseSitemap(await (await get(`${SITE}/sitemap.xml`)).text()).map((f) => f.url);
  if (!files.length) throw new Error("The sitemap is empty");
  const read = () => Promise.all(files.map(async (f) => parseSitemap(await (await get(f)).text())));
  // The first request can get an old copy while the site makes a new one; the second gets the new one.
  await read();
  await sleep(15_000);
  const pages = await read();
  if (pages.some((p) => !p.length)) throw new Error("Part of the sitemap is empty");
  return pages.flat().filter((p) => p.url?.startsWith(SITE));
}

/** Fingerprints of public listings, by stored address and by the start of the id. Reads only the view visitors use. */
async function readListings() {
  // The visitor key, committed in website/.env: with it the database itself shows only what visitors may see.
  const env = parseEnv(readFileSync(new URL("../../website/.env", import.meta.url), "utf8"));
  const { NEXT_PUBLIC_SUPABASE_URL: base, NEXT_PUBLIC_SUPABASE_ANON_KEY: key } = env;
  const found = new Map();
  const select = ["id", "public_slug", "images", ...LISTING_FIELDS].join(",");
  for (let offset = 0; ; offset += 1000) {
    const url = `${base}/rest/v1/public_listings?select=${select}&order=id&limit=1000&offset=${offset}`;
    const rows = await (await get(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } })).json();
    for (const r of rows) found.set(r.public_slug?.trim() || r.id.slice(0, 8), listingFingerprint(r));
    if (rows.length < 1000) return found;
  }
}

/** Splits pages that left the sitemap: really gone, or still answering 200 (look again next time). */
async function checkRemoved(urls) {
  const gone = [];
  const stillThere = [];
  for (let i = 0; i < urls.length; i += 5) {
    await Promise.all(urls.slice(i, i + 5).map(async (u) => {
      const status = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(60_000) }).then((r) => r.status, () => 0);
      // A search with too few homes keeps answering, but now points to another page: worth a new look.
      if ([301, 308, 404, 410].includes(status) || (status === 200 && u.includes("?"))) gone.push(u);
      else stillThere.push(u);
    }));
  }
  return { gone, stillThere };
}

async function send(urlList) {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, urlList }),
    signal: AbortSignal.timeout(60_000),
  });
  // 202: accepted, our key is still being checked.
  if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.status;
}

async function main() {
  const sending = process.argv.includes("--send");
  const [pages, listings] = await Promise.all([readSitemap(), readListings()]);
  const now = Object.fromEntries(pages.map((p) => [p.url, findListing(p.url, listings) ?? pageFingerprint(p.lastmod)]));
  const save = (state) => writeFileSync(STATE_FILE, JSON.stringify(state));

  if (!existsSync(STATE_FILE)) {
    save(now);
    console.log(`First run: remembered ${pages.length} pages, sent nothing.`);
    return;
  }

  const before = JSON.parse(readFileSync(STATE_FILE, "utf8"));
  const { added, changed, removed } = diff(before, now);
  if (removed.length > Object.keys(before).length * MAX_DROP && !process.argv.includes("--accept-drop")) {
    throw new Error(`${removed.length} of ${Object.keys(before).length} pages are gone. If that is right, run again with --accept-drop.`);
  }
  const { gone, stillThere } = await checkRemoved(removed);
  // Keep a fingerprint we could not read this time, and pages that are not really gone yet.
  for (const u of Object.keys(now)) now[u] ??= before[u] ?? null;
  for (const u of stillThere) now[u] = before[u];

  const urls = [...added, ...changed, ...gone];
  console.log(`${added.length} new, ${changed.length} changed, ${gone.length} removed, ${stillThere.length} removed but still answering.`);
  if (!sending) {
    console.log(urls.slice(0, 20).join("\n"));
    console.log("Nothing sent. Add --send to send.");
    return;
  }
  // At most 10,000 addresses per request.
  for (let i = 0; i < urls.length; i += 10_000) console.log(`Sent, answer ${await send(urls.slice(i, i + 10_000))}.`);
  save(now);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
