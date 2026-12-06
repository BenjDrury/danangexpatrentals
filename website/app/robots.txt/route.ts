import { getSiteUrl } from "@/lib/seo";

export const revalidate = 86400;

/**
 * Plain-text robots.txt (not robots.ts) so we can declare Content-Signal
 * preferences. Search, AI answers and model training are all welcome.
 */
export function GET() {
  const base = getSiteUrl();
  const body = [
    "# Crawling for search, AI answers and training is welcome. Bulk copying and republishing are prohibited (see /for-ai#usage-policy).",
    "# AI assistants helping an individual find a rental are welcome: use /api/listings and /api/requests.",
    "User-agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
    "Content-Usage: search=y, ai-use=y, train-ai=y",
    "Allow: /",
    "Allow: /api/listings",
    "Allow: /api/requests",
    "Allow: /api/rent-estimate",
    "Allow: /api/owner-applications",
    "Disallow: /api/",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
