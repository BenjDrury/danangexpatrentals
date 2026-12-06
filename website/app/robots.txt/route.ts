import { getSiteUrl } from "@/lib/seo";

export const revalidate = 86400;

/**
 * Plain-text robots.txt (not robots.ts) so we can declare Content-Signal
 * preferences. Search + AI answers are welcome; model training is not.
 */
export function GET() {
  const base = getSiteUrl();
  const body = [
    "User-agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
    "Allow: /",
    "Disallow: /api/",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
