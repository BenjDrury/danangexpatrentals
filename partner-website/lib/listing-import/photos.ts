import { getServiceRoleClient } from "@/lib/supabase/server";

/**
 * Facebook photo links expire within days, so imported photos are copied into the company's
 * folder in our storage (deleting the listing later cleans them up like any upload).
 */

const MAX_PHOTOS = 10;
const MIN_BYTES = 10_000;
const MAX_BYTES = 8_000_000;

async function download(url: string): Promise<Buffer | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(20_000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Referer: "https://www.facebook.com/",
        Accept: "image/avif,image/webp,image/*,*/*;q=0.8",
      },
    });
    if (!res.ok || !(res.headers.get("content-type") ?? "").startsWith("image/")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length >= MIN_BYTES && buf.length <= MAX_BYTES ? buf : null;
  } catch {
    return null;
  }
}

/** Public URLs of the photos that copied; failures are skipped. */
export async function copyPhotosToCompany(estateCompanyId: string, sourceUrls: string[]): Promise<string[]> {
  const service = getServiceRoleClient();
  if (!service) return [];
  const batch = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const results = await Promise.all(
    sourceUrls.slice(0, MAX_PHOTOS).map(async (url, i) => {
      const buf = await download(url);
      if (!buf) return null;
      const path = `${estateCompanyId}/import-${batch}-${i}.jpg`;
      const { error } = await service.storage
        .from("apartments")
        .upload(path, buf, { contentType: "image/jpeg", upsert: false, cacheControl: "31536000" });
      if (error) return null;
      return service.storage.from("apartments").getPublicUrl(path).data.publicUrl;
    }),
  );
  return results.filter((u): u is string => Boolean(u));
}
