import type { Metadata } from "next";
import { getGuideArticle } from "@/app/lib/living-guide";
import { getGuideVi } from "@/app/lib/living-guide.vi";
import { buildPageMetadata } from "@/lib/seo";

export { default, generateStaticParams } from "@/app/moving-guide/[slug]/page";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getGuideArticle(slug);
  const vi = getGuideVi(slug);
  if (!article || !vi) return { title: "Không tìm thấy bài viết" };
  return buildPageMetadata({
    lang: "vi",
    title: vi.title,
    description: vi.description,
    path: `/moving-guide/${slug}`,
    image: article.heroImage?.src ?? null,
    imageAlt: vi.heroAlt ?? vi.title,
    type: "article",
  });
}
