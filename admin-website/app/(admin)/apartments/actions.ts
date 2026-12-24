"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { sendListingLiveEmail } from "@/lib/listing-live-email";
import { createClient } from "@/lib/supabase/server";

/** Puts a listing that is waiting for approval on the site and emails the realtor. Same as approving it in Partner Studio. */
export async function approveListing(id: string): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("apartments")
    .update({
      status: "available",
      last_validity_check: now,
      last_bumped_at: now,
      live_rejection_note: null,
      updated_at: now,
    })
    .eq("id", id)
    .eq("status", "pending_review")
    .select("id, estate_company_id")
    .maybeSingle();
  if (error) return { error: error.message };
  if (!data) return { error: "This listing is no longer waiting for approval." };

  const companyId = data.estate_company_id as string | null;
  // After the response: a slow or failed email must not hold up or undo the approval.
  if (companyId) after(() => sendListingLiveEmail(id, companyId).catch((e) => console.error("listing live email failed", id, e)));
  revalidatePath("/apartments");
  return { ok: true };
}
