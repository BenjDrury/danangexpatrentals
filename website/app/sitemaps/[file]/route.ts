import { buildSitemap, XML_HEADERS } from "@/lib/sitemaps";

export const revalidate = 3600;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;
  const xml = await buildSitemap(file);
  if (!xml) return new Response("Not found", { status: 404 });
  return new Response(xml, { headers: XML_HEADERS });
}
