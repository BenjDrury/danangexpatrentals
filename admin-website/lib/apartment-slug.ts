import { getPublicSiteUrl } from "@/lib/contact-links";

function slugify(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

/** Same readable path the public site uses: `{title-slug}-{first 8 of id}`. Keep in sync with website/lib/area-utils.ts. */
export function apartmentSlugUrl(a: { id: string; title: string; public_slug?: string | null }): string {
  const stored = a.public_slug?.trim();
  const slug =
    stored ||
    `${slugify(a.title).replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "apartment"}-${a.id.slice(0, 8)}`;
  return `${getPublicSiteUrl()}/apartments/${slug}`;
}
