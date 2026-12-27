import type { Metadata } from "next";
import { searchPlace } from "@/lib/apartment-search-params";
import { areaPath } from "@/lib/area-utils";
import { getApartments, getAreaBySlugOrId } from "@/lib/data";
import { factsSummary, homeFacts } from "@/lib/home-facts";
import { isMoreLang } from "@/lib/i18n";
import { translatedMetadata } from "@/lib/lang/metadata";

export { default } from "@/app/areas/[id]/page";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string; id: string }> }): Promise<Metadata> {
  const { lang, id } = await params;
  const area = await getAreaBySlugOrId(id);
  if (!area || !isMoreLang(lang)) return {};
  return translatedMetadata(lang, {
    title: `Apartments for rent in ${searchPlace(area.id).en}: homes and area guide`,
    description: factsSummary(homeFacts(await getApartments({ area_id: area.id })), area.id).en,
    path: areaPath(area),
    image: area.images?.find((url) => Boolean(url?.trim())) ?? null,
  });
}
