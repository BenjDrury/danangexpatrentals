import { GUIDE_ARTICLES } from "@/app/lib/living-guide";
import { guideToMarkdown } from "@/lib/guide-markdown";
import { landlordFullText } from "@/lib/landlord/markdown";
import { pageMarkdown } from "@/lib/page-markdown";
import { DEFAULT_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/seo";

export const revalidate = 3600;

/** Every guide in one Markdown file so agents can read and cite it in a single fetch. */
export async function GET() {
  const body = [
    `# ${SITE_NAME} — full guide text`,
    `> ${DEFAULT_DESCRIPTION}`,
    `Index: ${absoluteUrl("/llms.txt")}`,
    await pageMarkdown("avoid-scams"),
    ...GUIDE_ARTICLES.map((a) => guideToMarkdown(a)),
    landlordFullText(),
  ].join("\n\n");
  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
