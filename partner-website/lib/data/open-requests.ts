import type { OpenRequest } from "types";
import { areaFromText, getLastWrote, LEAD_COLUMNS, type LeadRow, OPEN_STATUSES } from "@/lib/data/leads";
import { getUsdVndRate } from "@/lib/fx";
import { isStillLooking } from "@/lib/lead-freshness";
import { toOpenRequest } from "@/lib/open-request";
import { getServiceRoleClient } from "@/lib/supabase/server";

/**
 * Renters who are still looking, for the public page on the website. One entry per person, newest first, holding only
 * what toOpenRequest lets through. Renters who want no messages from realtors are left out. Null: could not load.
 */
export async function getOpenRequests(): Promise<OpenRequest[] | null> {
  const service = getServiceRoleClient();
  if (!service) return null;
  const since = new Date(Date.now() - 120 * 24 * 3600 * 1000).toISOString();
  const [leadRes, optRes, usdVndRate] = await Promise.all([
    service.from("leads").select(LEAD_COLUMNS).gte("created_at", since).order("created_at", { ascending: false }).limit(500),
    service.from("chat_optouts").select("email"),
    getUsdVndRate(),
  ]);
  if (leadRes.error || optRes.error) return null;
  const leads = ((leadRes.data ?? []) as LeadRow[]).filter((l) => !/@resend\.dev$/i.test(l.email?.trim() ?? ""));
  const optedOut = new Set((optRes.data ?? []).map((o) => o.email as string));

  const homeIds = [...new Set(leads.flatMap((l) => (l.apartment_id ? [l.apartment_id] : [])))];
  const customerIds = [...new Set(leads.flatMap((l) => (l.customer_id ? [l.customer_id] : [])))];
  const [homeRes, customerRes, lastWrote] = await Promise.all([
    service.from("apartments").select("id, area_id, price, price_usd, bedrooms").in("id", homeIds),
    service.from("customers").select("id, status").in("id", customerIds),
    getLastWrote(service, leads),
  ]);
  // Without the status, people who found a home would show up again.
  if (homeRes.error || customerRes.error) return null;
  const homes = new Map((homeRes.data ?? []).map((h) => [h.id as string, h]));
  const status = new Map((customerRes.data ?? []).map((c) => [c.id as string, c.status as string]));

  const people = new Map<string, LeadRow[]>();
  for (const l of leads) {
    const person = l.customer_id ?? l.id;
    people.set(person, [...(people.get(person) ?? []), l]);
  }
  const out: OpenRequest[] = [];
  for (const [person, rows] of people) {
    if (rows.some((l) => optedOut.has(l.email?.trim().toLowerCase() ?? ""))) continue;
    if (rows[0].customer_id && !OPEN_STATUSES.includes(status.get(rows[0].customer_id) ?? "")) continue;
    if (!isStillLooking(rows.map((l) => ({ createdAt: l.created_at, moveDate: l.move_date })), lastWrote.get(person) ?? null)) continue;
    const request = toOpenRequest(
      rows.map((l) => {
        const home = l.apartment_id ? homes.get(l.apartment_id) : undefined;
        return {
          createdAt: l.created_at,
          areaId: l.area_id ?? (home?.area_id as string | null | undefined) ?? areaFromText(l.preferred_area),
          budget: l.budget_range,
          moveDate: l.move_date,
          stay: l.length_of_stay,
          home: home ? { priceUsd: Number(home.price_usd ?? home.price) || null, bedrooms: (home.bedrooms as number | null) ?? null } : null,
        };
      }),
      usdVndRate,
    );
    if (request) out.push(request);
  }
  return out;
}
