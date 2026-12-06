import { findGuide } from "@/lib/landlord/content";
import { guideToMarkdown, hubToMarkdown } from "@/lib/landlord/markdown";
import { MD_HEADERS } from "@/lib/guide-markdown";

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug: raw } = await params;
  if (locale !== "vi" && locale !== "en") return new Response("Not found", { status: 404 });
  const slug = raw.replace(/\.md$/, "");
  if (slug === "hub") return new Response(hubToMarkdown(locale), { headers: MD_HEADERS });
  const guide = findGuide(locale, slug);
  if (!guide) return new Response("Not found", { status: 404 });
  return new Response(guideToMarkdown(guide, locale), { headers: MD_HEADERS });
}
