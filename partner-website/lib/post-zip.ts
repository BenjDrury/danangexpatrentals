/** Bundles a listing's photos and post text into one zip, in the browser. */

export function postFileName(title: string): string {
  const slug = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return `${slug || "listing"}.zip`;
}

const EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

async function fetchPhoto(url: string): Promise<{ bytes: Uint8Array; extension: string } | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return {
      bytes: new Uint8Array(await blob.arrayBuffer()),
      extension: EXTENSION[blob.type] ?? "jpg",
    };
  } catch {
    return null;
  }
}

/** Photos keep their order (01, 02, …). One that cannot be loaded is counted, not fatal. */
export async function buildPostZip(input: {
  caption: string;
  imageUrls: string[];
  onProgress?: (done: number) => void;
}): Promise<{ blob: Blob; missing: number }> {
  let done = 0;
  const [{ zipSync, strToU8 }, photos] = await Promise.all([
    import("fflate"),
    Promise.all(
      input.imageUrls.map(async (url) => {
        const photo = await fetchPhoto(url);
        input.onProgress?.(++done);
        return photo;
      }),
    ),
  ]);

  const files: Record<string, Uint8Array> = { "post.txt": strToU8(input.caption) };
  photos.forEach((photo, i) => {
    if (photo) files[`${String(i + 1).padStart(2, "0")}.${photo.extension}`] = photo.bytes;
  });
  const missing = photos.filter((p) => !p).length;
  if (photos.length > 0 && missing === photos.length) throw new Error("No photo could be loaded.");

  // Photos are already compressed, so only store them.
  const zipped = zipSync(files, { level: 0 });
  return { blob: new Blob([zipped as BlobPart], { type: "application/zip" }), missing };
}
