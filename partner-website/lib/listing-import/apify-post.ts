/**
 * Fetch ONE public Facebook post (text + photo URLs) through Apify's official Facebook Posts
 * Scraper. Pay per event: about $0.004 per post plus $0.001 per run (Dec 2026, bronze tier).
 * Each run is capped at MAX_CHARGE_USD on Apify's side. Server only.
 */

const ACTOR = "apify~facebook-posts-scraper";
export const APIFY_MAX_CHARGE_USD = 0.02;
/** What one fetch is booked at in our ledger (Apify bills per event, not per token). */
export const APIFY_POST_COST_USD = 0.005;

export function apifyConfigured(): boolean {
  return Boolean(process.env.APIFY_TOKEN?.trim());
}

export type FetchedPost = { postId: string | null; text: string; imageUrls: string[] };

type Attachment = { __typename?: string; image?: { uri?: string }; thumbnail?: string };

export async function fetchFacebookPost(url: string): Promise<FetchedPost | null> {
  const token = process.env.APIFY_TOKEN?.trim();
  if (!token) throw new Error("APIFY_TOKEN is not set.");
  const res = await fetch(
    `https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items?timeout=60&maxTotalChargeUsd=${APIFY_MAX_CHARGE_USD}`,
    {
      method: "POST",
      signal: AbortSignal.timeout(75_000),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ startUrls: [{ url }], resultsLimit: 1 }),
    },
  );
  if (!res.ok) throw new Error(`Apify ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const items = (await res.json()) as Record<string, unknown>[];
  const item = Array.isArray(items) ? items.find((i) => typeof i?.text === "string") : null;
  if (!item) return null;

  const imageUrls = ((item.attachments as Attachment[] | undefined) ?? [])
    .filter((a) => a?.__typename === "Photo")
    .map((a) => a.image?.uri ?? a.thumbnail ?? "")
    .filter((u) => /^https:\/\//.test(u));
  const postId = String(item.legacyId ?? item.postId ?? "") || null;
  return { postId, text: String(item.text ?? "").trim(), imageUrls: [...new Set(imageUrls)] };
}
