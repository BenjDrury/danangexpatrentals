import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET_MARKER = "/storage/v1/object/public/apartments/";

/** Storage object paths (inside this company's folder) for public apartments-bucket URLs. */
export function apartmentStoragePaths(urls: string[], estateCompanyId: string): string[] {
  const paths: string[] = [];
  for (const url of urls) {
    const idx = url.indexOf(BUCKET_MARKER);
    if (idx === -1) continue;
    const path = decodeURIComponent(url.slice(idx + BUCKET_MARKER.length).split("?")[0] ?? "");
    if (path && path.startsWith(`${estateCompanyId}/`)) paths.push(path);
  }
  return [...new Set(paths)];
}

export function listingPhotoUrls(row: { main_image?: string | null; images?: string[] | null }): string[] {
  return [row.main_image ?? null, ...(row.images ?? [])].filter((u): u is string => Boolean(u?.trim()));
}

/**
 * Remove a deleted listing's photos from storage, except those another listing of the company
 * still shows (duplicated listings share photo files).
 */
export async function removeUnsharedListingPhotos(
  supabase: SupabaseClient,
  estateCompanyId: string,
  deletedPhotoUrls: string[],
): Promise<void> {
  const paths = apartmentStoragePaths(deletedPhotoUrls, estateCompanyId);
  if (!paths.length) return;

  const { data: others, error } = await supabase
    .from("apartments")
    .select("main_image, images")
    .eq("estate_company_id", estateCompanyId);
  // Unsure who else uses them: keep the files rather than break another listing.
  if (error) return;

  const stillUsed = new Set(
    apartmentStoragePaths((others ?? []).flatMap((row) => listingPhotoUrls(row)), estateCompanyId),
  );
  const orphaned = paths.filter((p) => !stillUsed.has(p));
  if (orphaned.length) await supabase.storage.from("apartments").remove(orphaned);
}
