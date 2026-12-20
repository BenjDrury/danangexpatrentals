import type { Apartment } from "types";
import { checkAiAllowance, recordAiUsage } from "@/lib/ai/usage";
import { APIFY_POST_COST_USD, apifyConfigured, fetchFacebookPost } from "./apify-post";
import type { ListingDraft } from "./draft";
import { parseFacebookPostLink } from "./facebook-url";
import { draftFromPostText, type ImportFailure } from "./from-text";
import { copyPhotosToCompany } from "./photos";
import { findScrapedPost } from "./scraped-post";

export type LinkImportFailure = ImportFailure | "bad_link" | "not_found";

/** Where the post came from: our own scrape (free) or a fresh Apify fetch (paid). */
export type LinkImportSource = "scraped_listing" | "scraped_post" | "apify";

/** A listing the regular scrape already made: copy its fields instead of paying OpenAI again. */
function draftFromApartment(a: Apartment): ListingDraft {
  return {
    title: a.title,
    description: a.description,
    area_id: a.area_id,
    bedrooms: a.bedrooms,
    bathrooms: a.bathrooms,
    size_sqm: a.size_sqm,
    property_type: a.property_type ?? null,
    available_from: a.available_from,
    min_lease_months: a.min_lease_months,
    deposit_months: a.deposit_months ?? null,
    agency_fee_months: a.agency_fee_months ?? null,
    utilities_included: a.utilities_included ?? null,
    features: a.features,
    price_amount: a.price_amount ?? a.price,
    price_currency: a.price_currency ?? "USD",
  };
}

/**
 * Facebook post link → form draft with photos. Order, cheapest first:
 * 1. our scrape already made a listing from it: copy that (free)
 * 2. our scrape stored the post with its photos: read its text with OpenAI (fractions of a cent)
 * 3. fetch it from Facebook through Apify (about half a cent), then OpenAI
 */
export async function draftFromFacebookLink(input: {
  link: string;
  estateCompanyId: string;
  userId: string;
}): Promise<{ draft: ListingDraft; source: LinkImportSource; photos: number } | { error: LinkImportFailure }> {
  const parsed = parseFacebookPostLink(input.link);
  if (!parsed) return { error: "bad_link" };

  const found = parsed.postId ? await findScrapedPost(parsed.postId) : null;
  // The scrape copies photos only for posts that became listings; without photos, fetch fresh.
  const scraped = found && (found.apartment || found.images.length) ? found : null;
  if (scraped?.apartment) {
    const images = scraped.apartment.images ?? [];
    return {
      draft: { ...draftFromApartment(scraped.apartment), main_image: scraped.apartment.main_image, images },
      source: "scraped_listing",
      photos: (scraped.apartment.main_image ? 1 : 0) + images.length,
    };
  }

  let text = scraped?.text ?? "";
  let photos = scraped?.images ?? [];
  let source: LinkImportSource = "scraped_post";

  if (!scraped) {
    if (!apifyConfigured()) return { error: "unavailable" };
    const allowance = await checkAiAllowance("listing_link_fetch", input.estateCompanyId);
    if (!allowance.ok) return { error: allowance.reason };
    try {
      const fetched = await fetchFacebookPost(parsed.url);
      await recordAiUsage({
        feature: "listing_link_fetch",
        estateCompanyId: input.estateCompanyId,
        userId: input.userId,
        model: "apify/facebook-posts-scraper",
        costUsd: APIFY_POST_COST_USD,
      });
      if (!fetched?.text) return { error: "not_found" };
      text = fetched.text;
      photos = await copyPhotosToCompany(input.estateCompanyId, fetched.imageUrls);
      source = "apify";
    } catch (err) {
      console.error("draftFromFacebookLink", err instanceof Error ? err.message : err);
      return { error: "failed" };
    }
  }

  const result = await draftFromPostText({ text, estateCompanyId: input.estateCompanyId, userId: input.userId });
  // Photos alone are still worth keeping when the text could not be read.
  if ("error" in result && !photos.length) return result;
  const draft: ListingDraft = "error" in result ? {} : result.draft;
  if (photos.length) {
    draft.main_image = photos[0];
    draft.images = photos.slice(1);
  }
  return { draft, source, photos: photos.length };
}
