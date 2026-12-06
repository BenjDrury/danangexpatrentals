/**
 * Flag scraped draft listings that need a human look: no price, unusual price,
 * or bedrooms never stated in the post. Writes attributes.review (no OpenAI, no cost).
 *   node scripts/run/flag-review-listings.mjs [--dry-run]
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { reviewFlags } from "./lib/structure.mjs";

const scriptsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: join(scriptsDir, ".env") });
config({ path: join(scriptsDir, ".secret.local") });

const dry = process.argv.includes("--dry-run");
const supabase = createClient(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const BED_RE = /\b(\d+\s*(br|bed|beds|bedroom|bedrooms|pn)|studio|phòng ngủ|phong ngu|1pn|2pn|3pn)\b/i;

const { data: raws, error } = await supabase
  .from("scrape_raw_posts")
  .select("apartment_id, body, apartments!inner(id, price_usd, attributes, property_type)")
  .not("apartment_id", "is", null);
if (error) throw error;

let flagged = 0;
for (const r of raws) {
  const a = r.apartments;
  const flags = reviewFlags({ bedroomsKnown: BED_RE.test(r.body || ""), usd: a.price_usd || 0, propertyType: a.property_type });
  const had = Array.isArray(a.attributes?.review) ? a.attributes.review : [];
  if (JSON.stringify(flags) === JSON.stringify(had)) continue;
  const attrs = { ...(a.attributes || {}) };
  if (flags.length) attrs.review = flags; else delete attrs.review;
  console.log(`${a.id}: ${flags.join("; ") || "(cleared)"}`);
  flagged += flags.length ? 1 : 0;
  if (!dry) await supabase.from("apartments").update({ attributes: attrs }).eq("id", a.id);
}
console.log(`${dry ? "Would flag" : "Flagged"} ${flagged} of ${raws.length} listings.`);
