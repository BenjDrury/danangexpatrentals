import { getSiteUrl } from "@/lib/seo";
import { ROBOTS_DISALLOWED_BOTS } from "@/lib/ai-policy";

export const revalidate = 86400;

/**
 * Plain-text robots.txt (not robots.ts) so we can declare Content-Signal
 * preferences. Search + AI answers are welcome; model training is not.
 */
export function GET() {
  const base = getSiteUrl();
  const body = [
    "# Bulk scraping, dataset building and model training are prohibited (see /for-ai#usage-policy).",
    "# AI assistants helping an individual find a rental are welcome: use /api/listings and /api/requests.",
    ...ROBOTS_DISALLOWED_BOTS.flatMap((b) => [`User-agent: ${b}`, "Disallow: /", ""]),
    "User-agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
    "Allow: /",
    "Allow: /api/listings",
    "Allow: /api/requests",
    "Disallow: /api/",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
