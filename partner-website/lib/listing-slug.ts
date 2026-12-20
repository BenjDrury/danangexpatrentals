/** Public URL slug for a new listing: readable title part plus a short random suffix. */
export function listingSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `${base || "listing"}-${Math.random().toString(36).slice(2, 7)}`;
}
