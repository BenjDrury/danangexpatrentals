import { notFound } from "next/navigation";
import { GuideArticlePage } from "@/app/components/landlord/GuidePages";
import { GUIDES, findGuide, guidePath } from "@/lib/landlord/content";
import { landlordMetadata } from "@/lib/landlord/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.vi.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const g = findGuide("vi", slug);
  if (!g) notFound();
  return landlordMetadata({
    locale: "vi",
    title: g.vi.title,
    description: g.vi.description,
    vi: guidePath(g, "vi"),
    en: guidePath(g, "en"),
    articleUpdated: g.updated,
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <GuideArticlePage locale="vi" slug={slug} />;
}
