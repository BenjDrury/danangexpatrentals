"use server";

import { revalidatePath } from "next/cache";
import { captureForUser } from "@/lib/analytics-server";
import { applyQuickAction } from "@/lib/data/quick-listing";
import { parseLifecycleAction } from "@/lib/listing-lifecycle";

export type QuickActionState = { error?: string; status?: string };

/** A button press on a signed email link. The token is checked again on every press. */
export async function submitQuickAction(token: string, raw: unknown): Promise<QuickActionState> {
  const action = parseLifecycleAction(raw);
  if ("error" in action) return action;

  const result = await applyQuickAction(token, action);
  if (result.error || !result.claims) return { error: result.error ?? "invalid" };

  const { claims } = result;
  await captureForUser(
    claims.userId,
    action.kind === "relist" ? "listing_relisted" : action.kind === "lease_end" ? "listing_lease_end_set" : "listing_validity_confirmed",
    {
      listing_id: claims.listingId,
      via: "email_link",
      ...(action.kind === "validity" ? { outcome: action.outcome, has_lease_end: Boolean(action.leaseEndsOn) } : {}),
    },
    claims.companyId,
  );

  revalidatePath("/");
  revalidatePath("/listings");
  revalidatePath(`/listings/${claims.listingId}`);
  return { status: result.status };
}
