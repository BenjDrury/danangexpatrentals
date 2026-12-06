import { buildSitemapIndex, XML_HEADERS } from "@/lib/sitemaps";

export const revalidate = 3600;

export function GET() {
  return new Response(buildSitemapIndex(), { headers: XML_HEADERS });
}
