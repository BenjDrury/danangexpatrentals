"use server";

import { revalidatePath } from "next/cache";
import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import { applyLifecycleAction } from "@/lib/data/listing-lifecycle-store";
import { parseLifecycleAction } from "@/lib/listing-lifecycle";
import { createClient } from "@/lib/supabase/server";

export type LeaseActionState = { error?: string; ok?: boolean };

function revalidate(id: string) {
  revalidatePath("/");
  revalidatePath("/listings");
  revalidatePath("/admin/approvals");
  revalidatePath(`/listings/${id}`);
}

/** Rented listing: set or clear when the current lease ends. */
export async function setLeaseEnd(id: string, leaseEndsOn: string | null): Promise<LeaseActionState> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };
  const action = parseLifecycleAction({ kind: "lease_end", leaseEndsOn });
  if ("error" in action) return action;

  const result = await applyLifecycleAction(await createClient(), session.estateCompanyId, id, action);
  if (result.error) return { error: result.error };

  await captureServer("listing_lease_end_set", { listing_id: id, cleared: !leaseEndsOn }, session);
  revalidate(id);
  return { ok: true };
}

/** Rented or reserved → waiting for approval, free from the day after the lease ends. */
export async function relistListing(id: string): Promise<LeaseActionState> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };

  const result = await applyLifecycleAction(await createClient(), session.estateCompanyId, id, {
    kind: "relist",
  });
  if (result.error) return { error: result.error };

  await captureServer("listing_relisted", { listing_id: id, via: "studio" }, session);
  revalidate(id);
  return { ok: true };
}
