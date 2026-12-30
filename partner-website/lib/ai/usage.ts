import { getServiceRoleClient } from "@/lib/supabase/server";

/**
 * Spend guard for paid API calls from Partner Studio (OpenAI, Apify): a per-company daily count per
 * feature and one global monthly budget, both from env. Every call is logged in public.ai_usage
 * before it is made.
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

/** `settle` replaces the amount set aside by what the call really cost. Without it, the full amount stays counted. */
export type AiReservation =
  | { ok: true; settle: (costUsd: number) => Promise<void> }
  | { ok: false; reason: "daily_limit" | "budget" | "unavailable" };

/**
 * Sets the most a call can cost aside before it is made, one at a time in the database (supabase/91-limits.sql). So
 * failed calls count, and many clicks at once cannot pass a limit together. No reservation, no call.
 */
export async function reserveAi(input: {
  feature: AiFeature;
  estateCompanyId: string | null;
  /** Someone with a Studio or admin profile; null for a renter. */
  userId: string | null;
  model: string;
  maxCostUsd: number;
}): Promise<AiReservation> {
  const service = getServiceRoleClient();
  if (!service) return { ok: false, reason: "unavailable" };
  const translate = input.feature === "chat_translate";
  const { data, error } = await service
    .rpc("ai_reserve", {
      p_feature: input.feature,
      p_company: input.estateCompanyId,
      p_user: input.userId,
      p_model: input.model,
      p_max_cost: input.maxCostUsd,
      p_budget: monthlyBudget(),
      p_feature_budget: translate ? envNumber("CHAT_TRANSLATE_MONTHLY_BUDGET_USD", DEFAULT_MONTHLY_TRANSLATE_USD) : null,
      // Translations are limited per person, in chat_translate_start.
      p_daily: translate ? null : envNumber("PARTNER_AI_DAILY_PER_COMPANY", DEFAULT_DAILY_PER_COMPANY),
    })
    .single<{ outcome: "ok" | "budget" | "daily_limit"; usage_id: number | null }>();
  if (error || !data) {
    console.error("ai_reserve:", error?.message);
    return { ok: false, reason: "unavailable" };
  }
  if (data.outcome !== "ok") return { ok: false, reason: data.outcome };
  return {
    ok: true,
    settle: async (costUsd) => {
      const { error: notSettled } = await service.rpc("ai_settle", { p_id: data.usage_id, p_cost: Math.round(costUsd * 100000) / 100000 });
      if (notSettled) console.error("ai_settle:", notSettled.message);
    },
  };
}
