import { EnglishOnly } from "@/components/EnglishOnly";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getRelatedGuides,
  getAllGuideSlugs,
  getGuideArticle,
} from "@/app/lib/living-guide";
import { getApartments, getAreas } from "@/lib/data";
import { areaDisplayName, areaPath } from "@/lib/area-utils";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  buildPageMetadata,
  faqPageJsonLd,
} from "@/lib/seo";
import { GuideArticleContent } from "../GuideArticleContent";
import { GUIDES_WITH_RENTS } from "@/app/lib/guide-answers";
import { getAreaRents } from "@/lib/area-rents";
import { getGuideFacts } from "@/lib/guide-facts";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getGuideArticle(slug);
  if (!article) return { title: "Guide not found" };
  const figure = article.blocks.find(
    (b): b is Extract<(typeof article.blocks)[number], { type: "figure" }> =>
      b.type === "figure"
  );
  const tourImage = article.blocks.find(
    (b): b is Extract<(typeof article.blocks)[number], { type: "tour" }> =>
      b.type === "tour"
  )?.image.src;
  const meta = buildPageMetadata({
    title: article.title,
    description: article.description,
    path: `/moving-guide/${article.slug}`,
    image: article.heroImage?.src ?? figure?.src ?? tourImage ?? null,
    imageAlt: article.heroImage?.alt ?? figure?.alt ?? article.title,
    type: "article",
  });
  const published = article.published ?? article.updated;
  const modified = article.updated ?? article.published;
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      ...(published ? { publishedTime: published } : {}),
      ...(modified ? { modifiedTime: modified } : {}),
    },
    alternates: {
      ...meta.alternates,
      types: { "text/markdown": `/moving-guide/${article.slug}.md` },
    },
  };
}

export default async function LivingGuideArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getGuideArticle(slug);
  if (!article) notFound();

  const related = getRelatedGuides(article.slug);
  const figure = article.blocks.find(
    (b): b is Extract<(typeof article.blocks)[number], { type: "figure" }> =>
      b.type === "figure"
  );
  const tourImage = article.blocks.find(
    (b): b is Extract<(typeof article.blocks)[number], { type: "tour" }> =>
      b.type === "tour"
  )?.image.src;
  const articlePath = `/moving-guide/${article.slug}`;
  const faqItems = article.blocks.flatMap((b) => (b.type === "faq" ? b.items : []));
  const jsonLd = [
    articleJsonLd({
      title: article.title,
      description: article.description,
      path: articlePath,
      image: article.heroImage?.src ?? figure?.src ?? tourImage ?? null,
      datePublished: article.published ?? article.updated,
      dateModified: article.updated ?? article.published,
    }),
    ...(faqItems.length ? [faqPageJsonLd(faqItems)] : []),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Living in Da Nang", path: "/moving-guide" },
      { name: article.title, path: articlePath },
    ]),
  ];

  const listings = article.showListings
    ? (await getApartments()).filter((a) => a.main_image).slice(0, 3)
    : undefined;

  const platformAreas =
    slug === "neighbourhoods"
      ? (await getAreas()).map((a) => ({
          id: a.id,
          name: areaDisplayName(a),
          vibe: a.vibe,
          href: areaPath(a),
        }))
      : undefined;

  const rents = GUIDES_WITH_RENTS.includes(slug) ? await getAreaRents() : undefined;
  const facts = await getGuideFacts(slug);

  return (
    <div className="min-h-screen bg-foam">
      <EnglishOnly>
      {jsonLd.map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}
      </EnglishOnly>
      <GuideArticleContent
        article={article}
        related={related}
        platformAreas={platformAreas}
        listings={listings}
        rents={rents}
        facts={facts}
      />
    </div>
  );
}
