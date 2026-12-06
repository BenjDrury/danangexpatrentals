/**
 * Photo download + storage, shared by ingest and structuring.
 * Photos are copied into our bucket only for posts that become new listings, so
 * skipped, duplicate and repost posts cost no storage.
 */
import { hasQrCode } from "./qr.mjs";

const MIN_IMAGE_BYTES = 25_000;
const MAX_IMAGES_PER_POST = 20;

export async function downloadImage(url, minBytes = MIN_IMAGE_BYTES) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(30_000),
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Referer: "https://www.facebook.com/",
      Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < minBytes) throw new Error(`too small (${buf.length}b)`);
  return buf;
}

/** Facebook CDN links expire, so copy the photos of a listing into our bucket. Returns public URLs. */
export async function storeImages(supabase, postId, sourceUrls, log = console.log) {
  const urls = (sourceUrls || []).slice(0, MAX_IMAGES_PER_POST);
  const one = async (i) => {
    try {
      const buf = await downloadImage(urls[i]);
      if (await hasQrCode(buf)) {
        log(`  photo ${i} of ${postId} dropped: QR code`);
        return null;
      }
      const path = `scraped/${postId}/${i}.jpg`;
      const up = await supabase.storage.from("apartments").upload(path, buf, { contentType: "image/jpeg", upsert: true, cacheControl: "31536000" });
      if (up.error) throw up.error;
      return supabase.storage.from("apartments").getPublicUrl(path).data.publicUrl;
    } catch (e) {
      log(`  photo ${i} of ${postId} skipped: ${e.message}`);
      return null;
    }
  };
  const out = [];
  for (let i = 0; i < urls.length; i += 5) {
    const batch = await Promise.all(urls.slice(i, i + 5).map((_, k) => one(i + k)));
    out.push(...batch.filter(Boolean));
  }
  return out;
}
