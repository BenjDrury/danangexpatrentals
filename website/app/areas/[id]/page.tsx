import { EnglishOnly } from "@/components/EnglishOnly";
import type { Metadata } from "next";
import { permanentRedirect, notFound } from "next/navigation";
import {
  AreaApartmentsSection,
  AreaHero,
  AreaIntro,
  AreaLocation,
  AreaOverview,
  AreaRentFacts,
  StickyAreaCta,
} from "@/app/components/area";
import { getAreaBySlugOrId, getApartments, getAreas } from "@/lib/data";
import {
  areaDisplayName,
  areaPath,
} from "@/lib/area-utils";
import { searchPlace, titlePlace } from "@/lib/apartment-search-params";
import { AREA_HOMES_SHOWN } from "@/app/lib/constants";
import { homeFacts, factsSummary } from "@/lib/home-facts";
import { homeListJsonLd, lastListingUpdate } from "@/lib/listing-jsonld";
import { mixPartners } from "@/lib/listing-score";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const revalidate = 600;

type Props = { params: Promise<{ id: string }> };

/** Built ahead and refreshed every ten minutes, so the page opens without waiting for the database. */
export async function generateStaticParams() {
  return (await getAreas()).map((a) => ({ id: areaPath(a).replace("/areas/", "") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const area = await getAreaBySlugOrId(id);
  if (!area) return { title: "Area not found" };
  const image = area.images?.find((url) => Boolean(url?.trim())) ?? null;
  const label = areaDisplayName(area);
  return buildPageMetadata({
    title: `Apartments for rent in ${titlePlace(area.id).en}: homes and area guide`,
    description: factsSummary(homeFacts(await getApartments({ area_id: area.id })), area.id).en,
    path: areaPath(area),
    image,
    imageAlt: `${label}, Da Nang`,
    markdownPath: `${areaPath(area)}.md`,
  });
}

export default async function AreaPage({ params }: Props) {
  const { id: slugOrId } = await params;
  const area = await getAreaBySlugOrId(slugOrId);

  if (!area) notFound();

  const canonicalSlug = areaPath(area).replace(/^\/areas\//, "");
  if (slugOrId !== canonicalSlug) {
    permanentRedirect(`/areas/${canonicalSlug}`);
  }

  const apartments = await getApartments({ area_id: area.id });
  const shown = mixPartners(apartments, true).slice(0, AREA_HOMES_SHOWN);
  const updated = lastListingUpdate(apartments);
  const facts = homeFacts(apartments);
  const label = areaDisplayName(area);
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Neighbourhoods", path: "/areas" },
    { name: label, path: areaPath(area) },
  ]);
  const homes = homeListJsonLd({
    name: `Apartments for rent in ${searchPlace(area.id).en}`,
    path: areaPath(area),
    homes: shown,
    total: apartments.length,
    dateModified: updated,
  });

  return (
    <div className="min-h-screen bg-foam pb-24">
      <EnglishOnly>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([crumbs, homes]) }}
      />
      </EnglishOnly>
      <AreaHero area={area} />
      <AreaRentFacts area={area} facts={facts} updated={updated} />
      <AreaIntro area={area} />
      <AreaApartmentsSection area={area} apartments={apartments} shown={shown} facts={facts} />
      <AreaLocation area={area} apartments={apartments} />
      <AreaOverview area={area} />
      <StickyAreaCta areaId={area.id} areaName={label} />
    </div>
  );
}
