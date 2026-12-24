import type { SupabaseClient } from "@supabase/supabase-js";
import { queueApprovalRequestEmail } from "@/lib/approval-request-email";
import { lifecyclePatch, type LifecycleAction } from "@/lib/listing-lifecycle";

/**
 * Apply a lifecycle action to one listing of a company. Works with the signed-in client (Studio)
 * and the service client (email links); the rules live in lib/listing-lifecycle.ts.
 */
export async function applyLifecycleAction(
  supabase: SupabaseClient,
  estateCompanyId: string,
  listingId: string,
  action: LifecycleAction,
): Promise<{ error?: string; status?: string }> {
  const { data: existing, error: readError } = await supabase
    .from("apartments")
    .select("status, lease_ends_on")
    .eq("id", listingId)
    .eq("estate_company_id", estateCompanyId)
    .maybeSingle();
  if (readError) return { error: readError.message };
  if (!existing) return { error: "Listing not found." };

  const result = lifecyclePatch(action, {
    status: existing.status as string | null,
    lease_ends_on: existing.lease_ends_on as string | null,
  });
  if ("error" in result) return result;

  const { error } = await supabase
    .from("apartments")
    .update(result.patch)
    .eq("id", listingId)
    .eq("estate_company_id", estateCompanyId);
  if (error) return { error: error.message };
  // Relisting a rented or reserved home asks for approval again.
  if (result.patch.status === "pending_review") await queueApprovalRequestEmail(supabase, listingId);
  return { status: String(result.patch.status ?? existing.status ?? "") };
}
