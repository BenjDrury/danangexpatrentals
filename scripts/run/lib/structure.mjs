/**
 * Turn stored raw posts into live apartments, cheaply:
 *   quality filter -> duplicate check (refreshes the original) -> ONE OpenAI call -> insert.
 * OpenAI is only ever called for new, non-duplicate, listing-like posts, under a
 * monthly budget and a per-run cap. Everything else costs nothing.
 */

import { createRequire } from "module";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { dHash, findDuplicate, findStructuredDuplicate, hashFromUrl } from "./dedupe.mjs";
import { downloadImage, storeImages } from "./photos.mjs";
import { rejectPostReason } from "./fb-post-quality.mjs";
import { geocodeListing } from "./geocode.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { sanitizeListingDescription } = require(
  join(__dirname, "../../../types/dist/lib/sanitize-listing-description.js")
);
const { resolveListingTerms, parseMonthsOfRent, parseUtilitiesIncluded } = require(
  join(__dirname, "../../../types/dist/lib/listing-terms.js")
);

/** USD per 1M tokens [input, output]. Estimates for budgeting; update if pricing changes. */
const PRICING = {
  "gpt-4.1-nano": [0.1, 0.4],
  "gpt-4o-mini": [0.15, 0.6],
  "gpt-4.1-mini": [0.4, 1.6],
  "gpt-5-mini": [0.25, 2],
  "gpt-4o": [2.5, 10],
};
const VND_TO_USD = Number(process.env.VND_TO_USD) || 25000;
const MAX_BODY_CHARS = 4000;

const FEATURE_LABELS = {
  pool: "Pool",
  sea_view: "Sea view",
  balcony: "Balcony",
  elevator: "Elevator",
  parking: "Parking",
  pets_allowed: "Pet friendly",
  washing_machine: "Washing machine",
  air_conditioning: "Air conditioning",
  workspace: "Workspace / desk",
};

function systemPrompt(areas) {
  const areaList = areas.map((a) => `- "${a.id}": ${a.name}`).join("\n");
  return `You extract rental listing data from one Facebook post for an expat-rentals site covering Da Nang and Hoi An (Hoi An areas have ids starting "HA-"). Reply with ONE raw JSON object, no markdown.

Use null for anything not stated or not clearly implied. NEVER guess distances or amenities.
Never output 0 for a distance or false for an amenity just because the post is silent: silence = null. Only use false when the post says the feature is absent.

{
 "is_listing": <true if this post offers a specific property for rent, else false>,
 "area_id": "<the CLOSEST one of the ids below; always pick one>",
 "title": "<max 100 chars, for expats>",
 "description": "<clear English summary, NO phone/email/Zalo/WhatsApp/Telegram>",
 "rent_amount": <number or null>,
 "rent_currency": "VND" | "USD" | null,
 "bedrooms": <integer, 0 for studio, null if the post does not say>, "bathrooms": <integer or null>, "size_sqm": <number or null>,
 "property_type": "apartment|house|villa|serviced",
 "furnished": "furnished|semi|unfurnished|null",
 "utilities_included": "not_included|partial|included|null",
 "deposit_months": <number or null>, "agency_fee_months": <number or null>,
 "min_lease_months": <integer or null>, "available_from": "<YYYY-MM-DD or null>",
 "attributes": {
   "pool": <bool|null>, "hot_tub": <bool|null>, "gym": "in_building"|"nearby"|null,
   "sea_view": <bool|null>, "balcony": <bool|null>, "elevator": <bool|null>,
   "parking": <bool|null>, "pets_allowed": <bool|null>, "washing_machine": <bool|null>,
   "air_conditioning": <bool|null>, "workspace": <bool|null>,
   "floor": <integer|null>, "building_name": <string|null>, "street": <string|null>,
   "distances_m": { "beach": <meters|null>, "city_center": <meters|null>, "airport": <meters|null>, "supermarket": <meters|null> }
 }
}

Distances: only when the post states them ("100m to the beach", "5 min walk" = about 400 m, "2 km"). Convert to meters. Otherwise null.
Bedrooms: read them from anywhere in the post or its title: "1BR", "2 BRs", "2PN", "2 phòng ngủ", "2 bed", "1+1" (= 2), "studio" or "căn hộ mini" (= 0). A "room for rent" / "phòng trọ" is 1. Only return null when the post truly never says.
Rent: monthly. "7 million", "7tr", "7,000,000" are VND; "$300" is USD. A range -> the lower figure.

AREAS (area_id must be one of these):
${areaList}`;
}

function monthStartIso() {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

export async function openaiSpentThisMonth(supabase) {
  const { data, error } = await supabase
    .from("scrape_runs")
    .select("openai_cost_usd")
    .gte("started_at", monthStartIso());
  if (error) throw new Error(error.message);
  return (data || []).reduce((s, r) => s + Number(r.openai_cost_usd || 0), 0);
}

async function callOpenAI({ apiKey, model, system, body }) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(60_000), // a hung connection must not stall the whole run
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      // gpt-5 family: no temperature; keep hidden reasoning (billed as output) minimal.
      ...(model.startsWith("gpt-5") ? { reasoning_effort: "minimal" } : { temperature: 0.1 }),
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: body.slice(0, MAX_BODY_CHARS) },
      ],
    }),
  });
  if (!res.ok) {
    const err = new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  const json = await res.json();
  const [pin, pout] = PRICING[model] || PRICING["gpt-4o"];
  const u = json.usage || {};
  const cost = ((u.prompt_tokens || 0) * pin + (u.completion_tokens || 0) * pout) / 1e6;
  return { parsed: JSON.parse(json.choices[0].message.content), cost };
}

/** Keep only known attribute keys with sane types; unknown = absent. */
function cleanAttributes(a) {
  if (!a || typeof a !== "object") return {};
  const out = {};
  for (const k of ["pool", "hot_tub", "sea_view", "balcony", "elevator", "parking", "pets_allowed", "washing_machine", "air_conditioning", "workspace"]) {
    if (typeof a[k] === "boolean") out[k] = a[k];
  }
  if (a.gym === "in_building" || a.gym === "nearby") out.gym = a.gym;
  if (Number.isInteger(a.floor) && a.floor >= 0 && a.floor < 100) out.floor = a.floor;
  for (const k of ["building_name", "street"]) {
    if (typeof a[k] === "string" && a[k].trim()) out[k] = a[k].trim().slice(0, 120);
  }
  const d = {};
  for (const k of ["beach", "city_center", "airport", "supermarket"]) {
    const v = Number(a.distances_m?.[k]);
    // 0 m is never a real answer here; models emit it for "unknown". Treat as absent.
    if (Number.isFinite(v) && v >= 10 && v <= 60000) d[k] = Math.round(v);
  }
  if (Object.keys(d).length) out.distances_m = d;
  return out;
}

function featureLabels(attrs, furnished) {
  const f = new Set();
  for (const [k, label] of Object.entries(FEATURE_LABELS)) if (attrs[k] === true) f.add(label);
  if (attrs.gym === "in_building") f.add("Gym");
  if (attrs.distances_m?.beach != null && attrs.distances_m.beach <= 500) f.add("Near beach");
  if (furnished === "furnished") f.add("Furnished");
  else if (furnished === "semi") f.add("Semi-furnished");
  else if (furnished === "unfurnished") f.add("Unfurnished");
  return [...f];
}

/** Reasons a human should check a draft before publishing. Stored in attributes.review. */
export function reviewFlags({ bedroomsKnown, usd, propertyType }) {
  const flags = [];
  if (!bedroomsKnown) flags.push("bedrooms unknown (set to 1)");
  if (!(usd > 0)) flags.push("no price");
  else if (usd > (propertyType === "villa" || propertyType === "house" ? 6000 : 3000)) flags.push(`price high ($${usd}): maybe a sale or wrong currency`);
  else if (usd < 150) flags.push(`price low ($${usd}): maybe wrong currency`);
  return flags;
}

/** Number or null. Number(null) is 0 in JS, so "not stated" must not go through Number() directly. */
function numOrNull(v) {
  if (v === null || v === undefined || v === "" || typeof v === "boolean") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function toApartmentRow(raw, x, areaIds, attrs) {
  const rent = Number(x.rent_amount);
  const hasRent = Number.isFinite(rent) && rent > 0;
  const vnd = hasRent && x.rent_currency === "VND" ? Math.round(rent) : null;
  const usd = !hasRent ? 0 : x.rent_currency === "USD" ? Math.round(rent) : Math.round(rent / VND_TO_USD);
  const description = sanitizeListingDescription(String(x.description || "").slice(0, 10000)) || null;
  const title = String(x.title || "Listing").slice(0, 120);
  const terms = resolveListingTerms({
    title,
    description,
    sourceText: raw.body,
    property_type: x.property_type,
    utilities_included: parseUtilitiesIncluded(x.utilities_included),
    deposit_months: parseMonthsOfRent(x.deposit_months),
    agency_fee_months: parseMonthsOfRent(x.agency_fee_months),
  });
  const images = raw.images || [];
  const bedroomsKnown = numOrNull(x.bedrooms) !== null;
  const review = reviewFlags({ bedroomsKnown, usd, propertyType: terms.property_type });
  if (review.length) attrs = { ...attrs, review };
  return {
    area_id: areaIds.has(x.area_id) ? x.area_id : null,
    estate_company_id: raw.estate_company_id,
    source_url: raw.permalink,
    source_post_id: raw.post_id,
    title,
    description,
    price: usd,
    price_display: usd > 0 ? `~$${usd}/month` : "Price on request",
    price_usd: usd > 0 ? usd : null,
    price_vnd: vnd,
    price_currency: "USD",
    price_amount: usd > 0 ? usd : null,
    main_image: images[0],
    images: images.slice(1),
    bedrooms: bedroomsKnown ? Math.min(99, Math.max(0, Math.round(Number(x.bedrooms)))) : 1,
    bathrooms: numOrNull(x.bathrooms) !== null && numOrNull(x.bathrooms) > 0 ? Math.min(99, Math.round(numOrNull(x.bathrooms))) : null,
    size_sqm: Number.isFinite(Number(x.size_sqm)) && Number(x.size_sqm) > 0 ? Math.round(Number(x.size_sqm)) : null,
    features: featureLabels(attrs, x.furnished),
    attributes: attrs,
    available_from: /^\d{4}-\d{2}-\d{2}$/.test(String(x.available_from || "")) ? x.available_from : null,
    min_lease_months: numOrNull(x.min_lease_months) !== null && numOrNull(x.min_lease_months) > 0 ? Math.round(numOrNull(x.min_lease_months)) : null,
    property_type: terms.property_type,
    utilities_included: terms.utilities_included,
    deposit_months: terms.deposit_months,
    agency_fee_months: terms.agency_fee_months,
    sort_order: 0,
    // Published straight away: duplicates never reach this point (they refresh the existing listing).
    status: "available",
    last_validity_check: raw.posted_at || new Date().toISOString(),
    source_last_seen_at: raw.posted_at || new Date().toISOString(),
  };
}

/**
 * @returns {Promise<{ structured:number, duplicates:number, skipped:number, openaiCost:number, stoppedBy:string|null }>}
 */
export async function structurePending({ supabase, settings, apiKey, maxCalls, dryRun = false, deadline = null, log = console.log }) {
  const stats = { structured: 0, duplicates: 0, skipped: 0, openaiCost: 0, stoppedBy: null };
  const budget = Number(settings.openai_monthly_budget_usd);
  let spentMonth = await openaiSpentThisMonth(supabase);
  log(`OpenAI: $${spentMonth.toFixed(4)} of $${budget.toFixed(2)} used this month · model ${settings.openai_model} · max ${maxCalls} call(s)`);
  if (!apiKey) {
    stats.stoppedBy = "no OPENAI_API_KEY";
    return stats;
  }

  const { data: areas } = await supabase.from("areas").select("id, name, centroid_lat, centroid_lon");
  const areaIds = new Set((areas || []).map((a) => a.id));
  const areaCentre = Object.fromEntries(
    (areas || []).filter((a) => a.centroid_lat != null).map((a) => [a.id, { lat: +a.centroid_lat, lon: +a.centroid_lon }]),
  );
  const system = systemPrompt(areas || []);
  const seen = { keys: new Set(), tokenSets: [] };
  let calls = 0;

  const { data: pending, error } = await supabase
    .from("scrape_raw_posts")
    .select("*")
    .is("structured_at", null)
    .is("duplicate_of", null)
    .order("posted_at", { ascending: false, nullsFirst: false })
    .limit(500);
  if (error) throw new Error(error.message);

  const mark = async (raw, patch) => {
    if (dryRun) return;
    await supabase.from("scrape_raw_posts").update({ structured_at: new Date().toISOString(), ...patch }).eq("id", raw.id);
  };

  for (const raw of pending || []) {
    if (calls >= maxCalls) { stats.stoppedBy = "per-run limit"; break; }
    if (deadline && Date.now() > deadline) { stats.stoppedBy = "time limit (rest next run)"; break; }
    if (spentMonth >= budget) { stats.stoppedBy = "monthly OpenAI budget"; break; }

    const reason = rejectPostReason(raw.body, seen);
    if (reason) { stats.skipped++; await mark(raw, { structure_note: `skipped: ${reason}` }); continue; }
    if (!raw.images?.length && !raw.source_images?.length) { stats.skipped++; await mark(raw, { structure_note: "skipped: no photos" }); continue; }

    // Duplicate check (free): hash the first photo lazily, then compare.
    if (!raw.photo_hash) {
      try {
        // Hash from our stored copy if there is one, else from the original Facebook link (nothing stored).
        raw.photo_hash = raw.images?.length
          ? await hashFromUrl(raw.images[0])
          : await dHash(await downloadImage(raw.source_images[0], 1000));
        if (!dryRun) await supabase.from("scrape_raw_posts").update({ photo_hash: raw.photo_hash }).eq("id", raw.id);
      } catch (e) {
        log(`  hash failed for ${raw.post_id}: ${e.message}`);
      }
    }
    const dup = await findDuplicate(supabase, raw);
    if (dup) {
      stats.duplicates++;
      log(`  duplicate ${raw.post_id} ≈ ${dup.original.post_id}: ${dup.reason}`);
      if (!dryRun) {
        await supabase.from("scrape_raw_posts").update({
          duplicate_of: dup.original.id, dedupe_reason: dup.reason, structured_at: new Date().toISOString(),
        }).eq("id", raw.id);
        // Repost = the listing is still available: refresh it instead of creating a new one.
        if (dup.original.apartment_id) {
          const now = new Date().toISOString();
          await supabase.from("apartments")
            .update({ last_validity_check: now, source_last_seen_at: now })
            .eq("id", dup.original.apartment_id);
        }
      }
      continue;
    }

    // One OpenAI call.
    let result;
    try {
      calls++;
      // A fresh "allow all models" change can take a while to reach every OpenAI backend;
      // a refused call costs nothing, so retry a few times before giving up.
      for (let attempt = 0; ; attempt++) {
        try {
          result = await callOpenAI({ apiKey, model: settings.openai_model, system, body: raw.body });
          break;
        } catch (err) {
          const transient403 = err.status === 403 && /does not have access/i.test(err.message);
          const timedOut = err.name === "TimeoutError" || err.name === "AbortError";
          if (!(transient403 || timedOut) || attempt >= 3) throw err;
          await new Promise((r) => setTimeout(r, 4000 * (attempt + 1)));
        }
      }
    } catch (e) {
      log(`  OpenAI failed for ${raw.post_id}: ${e.message}`);
      // Access, auth, quota and rate-limit errors affect every post: stop and leave
      // the post pending so it is retried once the account/model is fixed.
      if ([400, 401, 403, 404, 429, 500, 502, 503].includes(e.status)) {
        stats.stoppedBy = `OpenAI error ${e.status} (posts left pending)`;
        break;
      }
      await mark(raw, { structure_note: `error: ${e.message}`.slice(0, 300) });
      continue;
    }
    stats.openaiCost += result.cost;
    spentMonth += result.cost;
    const x = result.parsed;

    if (!x.is_listing) { stats.skipped++; await mark(raw, { structure_note: "skipped: not a listing (AI)" }); continue; }

    const attrs = cleanAttributes(x.attributes);
    if (!raw.estate_company_id) raw.estate_company_id = await lookupCompanyId(supabase, raw.author_id, raw.phones);
    const row = toApartmentRow(raw, x, areaIds, attrs);
    if (!row.area_id) {
      await mark(raw, { structure_note: "needs review: area not recognised" });
      continue;
    }

    // Structured duplicate check (same company + bedrooms + price + street/building).
    const sdup = await findStructuredDuplicate(supabase, row, raw.photo_hash);
    if (sdup) {
      stats.duplicates++;
      log(`  repost ${raw.post_id} ≈ existing listing: ${sdup.reason}`);
      if (!dryRun) {
        const now = new Date().toISOString();
        await supabase.from("scrape_raw_posts").update({
          duplicate_of: sdup.rawId, dedupe_reason: sdup.reason, structured_at: now,
        }).eq("id", raw.id);
        await supabase.from("apartments").update({ last_validity_check: now, source_last_seen_at: now }).eq("id", sdup.apartmentId);
      }
      continue;
    }
    if (dryRun) {
      log(JSON.stringify({ post: raw.post_id, title: row.title, area: row.area_id, price_usd: row.price_usd, bedrooms: row.bedrooms, features: row.features, attributes: attrs }, null, 1));
      stats.structured++;
      continue;
    }
    if (!raw.estate_company_id && raw.author_id) {
      raw.estate_company_id = await createCompany(supabase, raw);
      row.estate_company_id = raw.estate_company_id;
      await supabase.from("scrape_raw_posts").update({ estate_company_id: raw.estate_company_id }).eq("id", raw.id);
    }
    // Only now, for a genuinely new listing, copy the photos into our storage.
    if (!raw.images?.length) {
      const stored = await storeImages(supabase, raw.post_id, raw.source_images, log);
      if (!stored.length) {
        stats.skipped++;
        await mark(raw, { structure_note: "skipped: no photos" });
        continue;
      }
      raw.images = stored;
      row.main_image = stored[0];
      row.images = stored.slice(1);
      await supabase.from("scrape_raw_posts").update({ images: stored, source_images: null }).eq("id", raw.id);
    }
    const { data: apt, error: insErr } = await supabase.from("apartments").insert(row).select("id").single();
    if (insErr) {
      log(`  insert failed for ${raw.post_id}: ${insErr.message}`);
      await mark(raw, { structure_note: `insert error: ${insErr.message}`.slice(0, 300) });
      continue;
    }
    await mark(raw, { apartment_id: apt.id, structure_note: null });
    // Map location: building -> street -> area centre (free OpenStreetMap lookup, never blocks the listing).
    try {
      const c = areaCentre[row.area_id];
      if (c) {
        const g = await geocodeListing({ building: attrs.building_name, street: attrs.street }, c);
        await supabase.from("apartments").update({
          lat: g.lat, lng: g.lng, location_precision: g.precision, geocoded_at: new Date().toISOString(),
        }).eq("id", apt.id);
      }
    } catch (e) {
      log(`  geocode skipped for ${raw.post_id}: ${e.message}`);
    }
    await fillCompanyContact(supabase, raw);
    stats.structured++;
  }

  if (!stats.stoppedBy && (pending || []).length === 0) stats.stoppedBy = "nothing pending";
  return stats;
}

/** Fill empty contact fields on the company from this post (never overwrites). */
async function fillCompanyContact(supabase, raw) {
  if (!raw.estate_company_id) return;
  const { data: co } = await supabase
    .from("estate_companies")
    .select("contact_phone, contact_whatsapp, contact_email, logo_url")
    .eq("id", raw.estate_company_id)
    .maybeSingle();
  if (!co) return;
  const patch = {};
  if (!co.logo_url && raw.author_picture) patch.logo_url = raw.author_picture;
  if (raw.phones?.length && !co.contact_phone) patch.contact_phone = raw.phones[0];
  if (raw.phones?.length && !co.contact_whatsapp && /whats\s?app|zalo|wa\.me/i.test(raw.body || "")) patch.contact_whatsapp = raw.phones[0];
  if (!co.contact_email && raw.emails?.[0]) patch.contact_email = raw.emails[0];
  if (Object.keys(patch).length) await supabase.from("estate_companies").update(patch).eq("id", raw.estate_company_id);
}

/**
 * Look up (never create) the company for a post's author. Realtors post from several
 * Facebook profiles, so a profile we don't know yet joins the company with its phone number.
 */
export async function lookupCompanyId(supabase, authorId, phones = []) {
  if (authorId) {
    const own = await supabase.from("estate_companies").select("id").eq("facebook_id", authorId).maybeSingle();
    if (own.error) throw new Error(`company lookup failed: ${own.error.message}`);
    if (own.data) return own.data.id;
    // A profile matched by phone before stays with that company, with or without a number this time.
    const seen = await supabase.from("scrape_raw_posts").select("estate_company_id")
      .eq("author_id", authorId).not("estate_company_id", "is", null).limit(1);
    if (seen.error) throw new Error(`company lookup failed: ${seen.error.message}`);
    if (seen.data.length) return seen.data[0].estate_company_id;
  }
  return lookupCompanyByPhone(supabase, phones);
}

/** Among companies sharing a number: one with a login first, then an invited one, then most listings. */
async function lookupCompanyByPhone(supabase, phones) {
  if (!phones?.length) return null;
  const list = phones.join(",");
  const [companies, posts] = await Promise.all([
    supabase.from("estate_companies").select("id").or(`contact_phone.in.(${list}),contact_whatsapp.in.(${list})`),
    supabase.from("scrape_raw_posts").select("estate_company_id")
      .overlaps("phones", phones).not("estate_company_id", "is", null).limit(500),
  ]);
  const error = companies.error || posts.error;
  if (error) throw new Error(`company phone lookup failed: ${error.message}`);
  const ids = [...new Set([...companies.data.map((c) => c.id), ...posts.data.map((r) => r.estate_company_id)])];
  if (ids.length < 2) return ids[0] ?? null;

  const ranked = await Promise.all(ids.map(async (id) => {
    const [logins, invites, listings] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }).eq("estate_company_id", id),
      supabase.from("partner_invites").select("id", { count: "exact", head: true }).eq("estate_company_id", id).eq("status", "pending"),
      supabase.from("apartments").select("id", { count: "exact", head: true }).eq("estate_company_id", id),
    ]);
    return { id, logins: logins.count || 0, invites: invites.count || 0, listings: listings.count || 0 };
  }));
  ranked.sort((a, b) => b.logins - a.logins || b.invites - a.invites || b.listings - a.listings || a.id.localeCompare(b.id));
  return ranked[0].id;
}

/**
 * Companies are created only when their first listing is, so profiles that never
 * yield a listing are never turned into partners. Keyed on the numeric Facebook id.
 */
async function createCompany(supabase, raw) {
  const { data, error } = await supabase
    .from("estate_companies")
    .insert({
      facebook_id: raw.author_id,
      name: (raw.author_name || "Unknown").slice(0, 500),
      logo_url: raw.author_picture || null,
      page_url: raw.author_url || (raw.group_id ? `https://www.facebook.com/groups/${raw.group_id}/user/${raw.author_id}` : null),
    })
    .select("id")
    .single();
  if (error) throw new Error(`company insert failed: ${error.message}`);
  return data.id;
}
