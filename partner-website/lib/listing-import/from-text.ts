import { chatJson, maxCostUsd, openAiConfigured } from "@/lib/ai/openai";
import { reserveAi } from "@/lib/ai/usage";
import { getAreasForSelect } from "@/lib/data/listings";
import type { ListingDraft } from "./draft";
import { normalizeListingDraft } from "./normalize";
import { listingImportSystemPrompt, MAX_POST_CHARS } from "./prompt";

export const LISTING_IMPORT_MODEL = process.env.LISTING_IMPORT_MODEL?.trim() || "gpt-4.1-mini";

export type ImportFailure = "too_short" | "daily_limit" | "budget" | "unavailable" | "failed" | "empty";

/** Post text → form draft, through OpenAI, within the spend limits. Saves no listing. */
export async function draftFromPostText(input: {
  text: string;
  estateCompanyId: string;
  userId: string;
}): Promise<{ draft: ListingDraft } | { error: ImportFailure }> {
  const text = input.text.trim();
  if (text.length < 30) return { error: "too_short" };
  if (!openAiConfigured()) return { error: "unavailable" };

  const areas = await getAreasForSelect();
  const call = { model: LISTING_IMPORT_MODEL, system: listingImportSystemPrompt(areas), user: text.slice(0, MAX_POST_CHARS) };
  const reserved = await reserveAi({
    feature: "listing_import",
    estateCompanyId: input.estateCompanyId,
    userId: input.userId,
    model: LISTING_IMPORT_MODEL,
    maxCostUsd: maxCostUsd(call),
  });
  if (!reserved.ok) return { error: reserved.reason };

  try {
    const data = await chatJson<unknown>({ ...call, onCost: reserved.settle });
    return { draft: normalizeListingDraft(data, new Set(areas.map((a) => a.id))) };
  } catch (err) {
    console.error("draftFromPostText", err instanceof Error ? err.message : err);
    return { error: "failed" };
  }
}
