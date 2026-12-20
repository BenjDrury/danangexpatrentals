"use server";

import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import { chatJson, openAiConfigured } from "@/lib/ai/openai";
import { checkAiAllowance, recordAiUsage } from "@/lib/ai/usage";
import { getAreasForSelect } from "@/lib/data/listings";
import type { ListingDraft } from "@/lib/listing-import/draft";
import { filledFieldCount, normalizeListingDraft } from "@/lib/listing-import/normalize";
import { listingImportSystemPrompt, MAX_POST_CHARS } from "@/lib/listing-import/prompt";

export type ImportListingResult =
  | { ok: true; draft: ListingDraft; filled: number }
  | { ok: false; error: "too_short" | "daily_limit" | "budget" | "unavailable" | "failed" | "empty" };

const MODEL = process.env.LISTING_IMPORT_MODEL?.trim() || "gpt-4.1-mini";

/** Read a pasted Facebook/Zalo post and return a draft for the new-listing form. Saves nothing. */
export async function importListingFromPost(postText: string): Promise<ImportListingResult> {
  const session = await requirePartner();
  if (!session) return { ok: false, error: "unavailable" };
  const text = postText.trim();
  if (text.length < 30) return { ok: false, error: "too_short" };
  if (!openAiConfigured()) return { ok: false, error: "unavailable" };

  const allowance = await checkAiAllowance("listing_import", session.estateCompanyId);
  if (!allowance.ok) return { ok: false, error: allowance.reason };

  const areas = await getAreasForSelect();
  try {
    const { data, costUsd } = await chatJson<unknown>({
      model: MODEL,
      system: listingImportSystemPrompt(areas),
      user: text.slice(0, MAX_POST_CHARS),
    });
    await recordAiUsage({
      feature: "listing_import",
      estateCompanyId: session.estateCompanyId,
      userId: session.user.id,
      model: MODEL,
      costUsd,
    });

    const draft = normalizeListingDraft(data, new Set(areas.map((a) => a.id)));
    const filled = filledFieldCount(draft);
    await captureServer(
      "listing_import_parsed",
      { filled_fields: filled, post_chars: text.length, model: MODEL, cost_usd: Math.round(costUsd * 10000) / 10000 },
      session,
    );
    if (!filled) return { ok: false, error: "empty" };
    return { ok: true, draft, filled };
  } catch (err) {
    console.error("importListingFromPost", err instanceof Error ? err.message : err);
    return { ok: false, error: "failed" };
  }
}
