import { notFound } from "next/navigation";
import { AreaPricePage, priceAreas } from "@/app/components/landlord/PricePages";
import { PATHS, UI } from "@/lib/landlord/content";
import { landlordMetadata } from "@/lib/landlord/seo";

export const revalidate = 3600;
type Props = { params: Promise<{ area: string }> };

export async function generateMetadata({ params }: Props) {
  const { area } = await params;
  const row = (await priceAreas()).find((r) => r.slug === area);
  if (!row) notFound();
  return landlordMetadata({
    locale: "vi",
    title: UI.vi.areaPriceTitle(row.name),
    description: UI.vi.areaPriceSub(row.name),
    vi: `${PATHS.vi.prices}/${row.slug}`,
    en: `${PATHS.en.prices}/${row.slug}`,
  });
}

export default async function Page({ params }: Props) {
  const { area } = await params;
  return <AreaPricePage locale="vi" slug={area} />;
}
