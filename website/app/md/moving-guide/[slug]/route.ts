import { getGuideArticle } from "@/app/lib/living-guide";
import { guideToMarkdown, MD_HEADERS } from "@/lib/guide-markdown";
import { GUIDES_WITH_RENTS } from "@/app/lib/guide-answers";
import { getAreaRents } from "@/lib/area-rents";
import { getGuideFacts } from "@/lib/guide-facts";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const article = getGuideArticle(slug.replace(/\.md$/, ""));
  if (!article) return new Response("Not found", { status: 404 });
  const rents = GUIDES_WITH_RENTS.includes(article.slug) ? await getAreaRents() : undefined;
  return new Response(guideToMarkdown(article, rents, await getGuideFacts(article.slug)), { headers: MD_HEADERS });
}
