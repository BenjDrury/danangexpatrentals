"use server";

import { revalidatePath } from "next/cache";
import type { Apartment } from "types";
import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import { duplicateListingRow } from "@/lib/listing-duplicate";
import { createClient } from "@/lib/supabase/server";

export type DuplicateListingState = { error?: string; id?: string };

/** Copy a listing as a new draft (another unit in the same building, say). Photos are shared. */
export async function duplicateListing(
  id: string,
  titleSuffix = "copy",
): Promise<DuplicateListingState> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };

  const supabase = await createClient();
  const { data: source } = await supabase
    .from("apartments")
    .select("*")
    .eq("id", id)
    .eq("estate_company_id", session.estateCompanyId)
    .maybeSingle();
  if (!source) return { error: "Listing not found." };

  const { data, error } = await supabase
    .from("apartments")
    .insert(
      duplicateListingRow(source as Apartment, {
        estateCompanyId: session.estateCompanyId,
        titleSuffix: titleSuffix.trim().slice(0, 24) || "copy",
      }),
    )
    .select("id")
    .single();
  if (error || !data) return { error: error?.message ?? "Could not copy the listing." };

  await captureServer("listing_duplicated", { listing_id: data.id, source_listing_id: id }, session);

  revalidatePath("/");
  revalidatePath("/listings");
  return { id: data.id as string };
}
