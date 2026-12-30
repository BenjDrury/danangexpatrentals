import { getServiceRoleClient } from "@/lib/supabase/server";

/**
 * Spend guard for paid API calls from Partner Studio (OpenAI, Apify): a per-company daily count per
 * feature and one global monthly budget, both from env. Every call is logged in public.ai_usage.
 */

/**
 * listing_import: OpenAI reads a post. listing_link_fetch: Apify fetches a Facebook post.
 * chat_translate: OpenAI translates a chat message; its daily limit is per person, in the database.
 */
export type AiFeature = "listing_import" | "listing_link_fetch" | "chat_translate";

const DEFAULT_MONTHLY_BUDGET_USD = 3;
const DEFAULT_DAILY_PER_COMPANY = 20;
/** Part of the monthly budget, so translations never use up what realtors need to add listings. */
const DEFAULT_MONTHLY_TRANSLATE_USD = 2;

function envNumber(name: string, fallback: number): number {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

const monthlyBudget = () => envNumber("PARTNER_AI_MONTHLY_BUDGET_USD", DEFAULT_MONTHLY_BUDGET_USD);

type Service = NonNullable<ReturnType<typeof getServiceRoleClient>>;

/** Null when the ledger cannot be read. */
async function spentThisMonth(service: Service, feature?: AiFeature): Promise<number | null> {
  const { data, error } = await service.rpc("ai_spent_this_month", { p_feature: feature ?? null });
  return error || data === null ? null : Number(data);
}

/** Whether there is money left this month to translate a chat message. */
export async function canPayForTranslation(): Promise<boolean> {
  const service = getServiceRoleClient();
  if (!service) return false;
  const [all, own] = await Promise.all([spentThisMonth(service), spentThisMonth(service, "chat_translate")]);
  if (all === null || own === null) return false;
  return all < monthlyBudget() && own < envNumber("CHAT_TRANSLATE_MONTHLY_BUDGET_USD", DEFAULT_MONTHLY_TRANSLATE_USD);
}

export type AiAllowance = { ok: true } | { ok: false; reason: "daily_limit" | "budget" | "unavailable" };

export async function checkAiAllowance(feature: AiFeature, estateCompanyId: string): Promise<AiAllowance> {
  const service = getServiceRoleClient();
  if (!service) return { ok: false, reason: "unavailable" };

  const dayStart = new Date(Date.now() - 24 * 3600 * 1000);

  const [spent, { count, error: dayError }] = await Promise.all([
    spentThisMonth(service),
    service
      .from("ai_usage")
      .select("id", { count: "exact", head: true })
      .eq("feature", feature)
      .eq("estate_company_id", estateCompanyId)
      .gte("created_at", dayStart.toISOString()),
  ]);
  // Cannot see the ledger: do not spend blind.
  if (spent === null || dayError) return { ok: false, reason: "unavailable" };

  if (spent >= monthlyBudget()) {
    return { ok: false, reason: "budget" };
  }
  if ((count ?? 0) >= envNumber("PARTNER_AI_DAILY_PER_COMPANY", DEFAULT_DAILY_PER_COMPANY)) {
    return { ok: false, reason: "daily_limit" };
  }
  return { ok: true };
}

export async function recordAiUsage(input: {
  feature: AiFeature;
  estateCompanyId: string | null;
  /** Someone with a Studio or admin profile; null for a renter. */
  userId: string | null;
  model: string;
  costUsd: number;
}): Promise<void> {
  const service = getServiceRoleClient();
  if (!service) return;
  const { error } = await service.from("ai_usage").insert({
    feature: input.feature,
    estate_company_id: input.estateCompanyId,
    user_id: input.userId,
    model: input.model,
    cost_usd: Math.round(input.costUsd * 100000) / 100000,
  });
  if (error) console.error("recordAiUsage", error.message);
}
