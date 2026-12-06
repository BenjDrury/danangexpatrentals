import { getGuideArticle } from "@/app/lib/living-guide";
import { guideToMarkdown, MD_HEADERS } from "@/lib/guide-markdown";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const article = getGuideArticle(slug.replace(/\.md$/, ""));
  if (!article) return new Response("Not found", { status: 404 });
  return new Response(guideToMarkdown(article), { headers: MD_HEADERS });
}
