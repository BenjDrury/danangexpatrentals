/**
 * Duplicate detection for scraped posts. Cheap layers only (no OpenAI):
 *   1. candidate lookup in Postgres: shared phone OR similar text (pg_trgm)
 *   2. photo hash (64-bit dHash of the first photo) to confirm or veto
 * A post judged a duplicate is never sent to OpenAI; it refreshes the original instead.
 */

import sharp from "sharp";

const PHOTO_MATCH_MAX_BITS = 6; // near-identical photo
const PHOTO_DIFFERENT_MIN_BITS = 20; // clearly a different photo

/** 64-bit difference hash as 16 hex chars. */
export async function dHash(buffer) {
  const px = await sharp(buffer).grayscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
  let bits = 0n;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      bits = (bits << 1n) | (px[y * 9 + x] > px[y * 9 + x + 1] ? 1n : 0n);
    }
  }
  return bits.toString(16).padStart(16, "0");
}

export function hamming(a, b) {
  if (!a || !b) return null;
  let x = BigInt(`0x${a}`) ^ BigInt(`0x${b}`);
  let n = 0;
  while (x) {
    n += Number(x & 1n);
    x >>= 1n;
  }
  return n;
}

/** Hash a stored photo URL (our own storage, no Facebook headers needed). */
export async function hashFromUrl(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return dHash(Buffer.from(await res.arrayBuffer()));
}

/**
 * Decide whether `post` repeats an earlier post.
 * @returns {{ original: object, reason: string } | null}
 */
export async function findDuplicate(supabase, post) {
  const { data: cands, error } = await supabase.rpc("find_scrape_duplicate_candidates", {
    p_post_id: post.post_id,
    p_body: post.body || "",
    p_phones: post.phones || [],
    p_limit: 15,
  });
  if (error) throw new Error(`candidate lookup failed: ${error.message}`);

  // Agencies reuse one banner photo, one phone and one text template across many
  // DIFFERENT units, so photo/phone alone must never decide. Only near-identical
  // text is trusted here; everything subtler is compared on structured facts after
  // extraction (see findStructuredDuplicate).
  for (const c of cands || []) {
    const bits = hamming(post.photo_hash, c.photo_hash);
    const photoMatch = bits !== null && bits <= PHOTO_MATCH_MAX_BITS;
    const photoDiffers = bits !== null && bits >= PHOTO_DIFFERENT_MIN_BITS;
    const sim = Number(c.sim) || 0;

    if (sim >= 0.92 && !photoDiffers) return { original: c, reason: `near-identical text (${sim.toFixed(2)})` };
    if (photoMatch && sim >= 0.8) return { original: c, reason: `same photo + similar text (${sim.toFixed(2)})` };
  }
  return null;
}

function norm(v) {
  return String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Compare a freshly extracted listing with the same company's existing listings:
 * same bedrooms, price within 8%, and the same street or building name.
 * Safe for agencies because different units differ in street/building/price.
 * @returns {Promise<{ apartmentId: string, rawId: string|null, reason: string } | null>}
 */
export async function findStructuredDuplicate(supabase, row) {
  if (!row.estate_company_id) return null;
  const street = norm(row.attributes?.street);
  const building = norm(row.attributes?.building_name);
  if (!street && !building) return null; // not enough to be sure: keep as separate listing

  const { data: apts, error } = await supabase
    .from("apartments")
    .select("id, bedrooms, price_usd, attributes")
    .eq("estate_company_id", row.estate_company_id)
    .eq("bedrooms", row.bedrooms)
    .limit(200);
  if (error) throw new Error(`structured dedupe lookup failed: ${error.message}`);

  for (const a of apts || []) {
    const priceOk =
      row.price_usd && a.price_usd
        ? Math.abs(row.price_usd - a.price_usd) / Math.max(row.price_usd, a.price_usd) <= 0.08
        : !row.price_usd && !a.price_usd;
    if (!priceOk) continue;
    const sameStreet = street && norm(a.attributes?.street) === street;
    const sameBuilding = building && norm(a.attributes?.building_name) === building;
    if (sameStreet || sameBuilding) {
      const { data: rawRow } = await supabase.from("scrape_raw_posts").select("id").eq("apartment_id", a.id).maybeSingle();
      return {
        apartmentId: a.id,
        rawId: rawRow?.id ?? null,
        reason: `same company, ${row.bedrooms}BR, ~$${a.price_usd}, ${sameBuilding ? "building" : "street"} "${sameBuilding ? building : street}"`,
      };
    }
  }
  return null;
}
