import { getServiceRoleClient } from "@/lib/supabase/server";

/**
 * Spend guard for paid API calls from Partner Studio (OpenAI, Apify): a per-company daily count per
 * feature and one global monthly budget, both from env. Every call is logged in public.ai_usage.
 */

/** listing_import: OpenAI reads a post. listing_link_fetch: Apify fetches a Facebook post. */
export type AiFeature = "listing_import" | "listing_link_fetch";

const DEFAULT_MONTHLY_BUDGET_USD = 3;
const DEFAULT_DAILY_PER_COMPANY = 20;

function envNumber(name: string, fallback: number): number {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export type AiAllowance = { ok: true } | { ok: false; reason: "daily_limit" | "budget" | "unavailable" };

export async function checkAiAllowance(feature: AiFeature, estateCompanyId: string): Promise<AiAllowance> {
  const service = getServiceRoleClient();
  if (!service) return { ok: false, reason: "unavailable" };

  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);
  const dayStart = new Date(Date.now() - 24 * 3600 * 1000);

  const [{ data: month, error: monthError }, { count, error: dayError }] = await Promise.all([
    service.from("ai_usage").select("cost_usd").gte("created_at", monthStart.toISOString()),
    service
      .from("ai_usage")
      .select("id", { count: "exact", head: true })
      .eq("feature", feature)
      .eq("estate_company_id", estateCompanyId)
      .gte("created_at", dayStart.toISOString()),
  ]);
  // Cannot see the ledger: do not spend blind.
  if (monthError || dayError) return { ok: false, reason: "unavailable" };

  const spent = (month ?? []).reduce((sum, row) => sum + Number(row.cost_usd ?? 0), 0);
  if (spent >= envNumber("PARTNER_AI_MONTHLY_BUDGET_USD", DEFAULT_MONTHLY_BUDGET_USD)) {
    return { ok: false, reason: "budget" };
  }
  if ((count ?? 0) >= envNumber("PARTNER_AI_DAILY_PER_COMPANY", DEFAULT_DAILY_PER_COMPANY)) {
    return { ok: false, reason: "daily_limit" };
  }
  return { ok: true };
}

export async function recordAiUsage(input: {
  feature: AiFeature;
  estateCompanyId: string;
  userId: string;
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
