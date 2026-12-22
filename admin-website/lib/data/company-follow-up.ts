import type { SupabaseClient } from "@supabase/supabase-js";
import type { FollowUpState } from "@/lib/follow-up";

export type CommStats = { n: number; outbound: number; replied: boolean; lastOutboundAt: string | null };

/** Message counts per company, from partner_communications. */
export async function loadCommStats(supabase: SupabaseClient, companyIds: string[]): Promise<Map<string, CommStats>> {
  const stats = new Map<string, CommStats>();
  if (!companyIds.length) return stats;
  const { data } = await supabase
    .from("partner_communications")
    .select("estate_company_id, direction, created_at")
    .in("estate_company_id", companyIds)
    .neq("direction", "internal"); // status notes are not messages
  for (const c of (data ?? []) as Record<string, unknown>[]) {
    const k = String(c.estate_company_id);
    const s = stats.get(k) ?? { n: 0, outbound: 0, replied: false, lastOutboundAt: null };
    s.n += 1;
    if (c.direction === "inbound") s.replied = true;
    if (c.direction === "outbound") {
      s.outbound += 1;
      const at = typeof c.created_at === "string" ? c.created_at : null;
      if (at && (!s.lastOutboundAt || at > s.lastOutboundAt)) s.lastOutboundAt = at;
    }
    stats.set(k, s);
  }
  return stats;
}

export function followUpState(kind: string, claimed: boolean, s: CommStats | undefined): FollowUpState {
  return {
    kind,
    claimed,
    replied: s?.replied ?? false,
    outbound: s?.outbound ?? 0,
    lastOutboundAt: s?.lastOutboundAt ?? null,
  };
}
