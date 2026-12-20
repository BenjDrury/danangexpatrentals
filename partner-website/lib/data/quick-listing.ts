import { applyLifecycleAction } from "@/lib/data/listing-lifecycle-store";
import type { LifecycleAction } from "@/lib/listing-lifecycle";
import { verifyQuickLinkToken, type QuickLinkClaims } from "@/lib/quick-links";
import { getServiceRoleClient } from "@/lib/supabase/server";

export type QuickListing = {
  id: string;
  title: string;
  status: string;
  mainImage: string | null;
  leaseEndsOn: string | null;
  areaName: string | null;
  priceDisplay: string | null;
};

export type QuickListingLoad =
  | { ok: true; claims: QuickLinkClaims; listing: QuickListing }
  | { ok: false; reason: "invalid" | "expired" | "gone" | "unavailable" };

/**
 * Resolve a signed link to the listing it is for. The person must still be a partner of the
 * company; someone who left keeps no power through old emails.
 */
export async function loadQuickListing(token: string): Promise<QuickListingLoad> {
  const check = verifyQuickLinkToken(token);
  if (!check.ok) return check;
  const service = getServiceRoleClient();
  if (!service) return { ok: false, reason: "unavailable" };
  const { claims } = check;

  const [{ data: profile }, { data: row }] = await Promise.all([
    service.from("profiles").select("role, estate_company_id").eq("id", claims.userId).maybeSingle(),
    service
      .from("apartments")
      .select("id, title, status, main_image, lease_ends_on, price_display, area_id")
      .eq("id", claims.listingId)
      .eq("estate_company_id", claims.companyId)
      .maybeSingle(),
  ]);
  if (profile?.role !== "partner" || profile.estate_company_id !== claims.companyId) {
    return { ok: false, reason: "invalid" };
  }
  if (!row) return { ok: false, reason: "gone" };

  const { data: area } = row.area_id
    ? await service.from("areas").select("name").eq("id", row.area_id).maybeSingle()
    : { data: null };
  return {
    ok: true,
    claims,
    listing: {
      id: row.id as string,
      title: row.title as string,
      status: (row.status as string | null) ?? "available",
      mainImage: (row.main_image as string | null) ?? null,
      leaseEndsOn: (row.lease_ends_on as string | null) ?? null,
      areaName: (area?.name as string | undefined) ?? null,
      priceDisplay: (row.price_display as string | null) ?? null,
    },
  };
}

export async function applyQuickAction(
  token: string,
  action: LifecycleAction,
): Promise<{ error?: string; status?: string; claims?: QuickLinkClaims }> {
  const loaded = await loadQuickListing(token);
  if (!loaded.ok) return { error: loaded.reason };
  const service = getServiceRoleClient();
  if (!service) return { error: "unavailable" };
  const result = await applyLifecycleAction(service, loaded.claims.companyId, loaded.claims.listingId, action);
  return { ...result, claims: loaded.claims };
}
