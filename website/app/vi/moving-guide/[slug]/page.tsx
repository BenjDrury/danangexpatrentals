import type { Metadata } from "next";
import GuidePage from "@/app/moving-guide/[slug]/page";
import { getGuideArticle } from "@/app/lib/living-guide";
import { getGuideVi } from "@/app/lib/living-guide.vi";
import { toLangPath } from "@/lib/i18n";
import { articleJsonLd, buildPageMetadata } from "@/lib/seo";

export { generateStaticParams } from "@/app/moving-guide/[slug]/page";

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

/** The English page leaves its structured data out here; this adds the Vietnamese Article. */
export default async function VietnameseGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getGuideArticle(slug);
  const vi = getGuideVi(slug);
  return (
    <>
      {article && vi && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              ...articleJsonLd({
                title: vi.title,
                description: vi.description,
                path: toLangPath(`/moving-guide/${slug}`, "vi"),
                image: article.heroImage?.src ?? null,
                datePublished: article.published ?? article.updated,
                dateModified: article.updated ?? article.published,
              }),
              inLanguage: "vi",
            }),
          }}
        />
      )}
      <GuidePage params={params} />
    </>
  );
}
