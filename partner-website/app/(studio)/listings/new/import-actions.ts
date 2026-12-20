"use server";

import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import type { ListingDraft } from "@/lib/listing-import/draft";
import { draftFromFacebookLink, type LinkImportFailure, type LinkImportSource } from "@/lib/listing-import/from-link";
import { draftFromPostText, LISTING_IMPORT_MODEL, type ImportFailure } from "@/lib/listing-import/from-text";
import { filledFieldCount } from "@/lib/listing-import/normalize";

export type ImportListingResult =
  | { ok: true; draft: ListingDraft; filled: number; photos?: number; source?: LinkImportSource }
  | { ok: false; error: LinkImportFailure };

/** Read a pasted Facebook/Zalo post and return a draft for the new-listing form. Saves nothing. */
export async function importListingFromPost(postText: string): Promise<ImportListingResult> {
  const session = await requirePartner();
  if (!session) return { ok: false, error: "unavailable" };

  const result = await draftFromPostText({
    text: postText,
    estateCompanyId: session.estateCompanyId,
    userId: session.user.id,
  });
  if ("error" in result) return { ok: false, error: result.error };

  const filled = filledFieldCount(result.draft);
  await captureServer(
    "listing_import_parsed",
    {
      via: "text",
      filled_fields: filled,
      post_chars: postText.trim().length,
      model: LISTING_IMPORT_MODEL,
      cost_usd: Math.round(result.costUsd * 10000) / 10000,
    },
    session,
  );
  if (!filled) return { ok: false, error: "empty" satisfies ImportFailure };
  return { ok: true, draft: result.draft, filled };
}

/** Same, from a Facebook post link: text and photos. Saves no listing; photos go to storage. */
export async function importListingFromLink(link: string): Promise<ImportListingResult> {
  const session = await requirePartner();
  if (!session) return { ok: false, error: "unavailable" };

  const result = await draftFromFacebookLink({
    link,
    estateCompanyId: session.estateCompanyId,
    userId: session.user.id,
  });
  if ("error" in result) {
    await captureServer("listing_import_failed", { via: "link", reason: result.error }, session);
    return { ok: false, error: result.error };
  }

  const filled = filledFieldCount(result.draft);
  await captureServer(
    "listing_import_parsed",
    { via: "link", source: result.source, filled_fields: filled, photos: result.photos },
    session,
  );
  if (!filled) return { ok: false, error: "empty" };
  return { ok: true, draft: result.draft, filled, photos: result.photos, source: result.source };
}
