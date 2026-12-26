import { Section, SectionHero } from "@/app/components/sections";
import { getApartments, getAreas } from "@/lib/data";
import { areaDisplayName } from "@/lib/area-utils";
import { absoluteUrl, breadcrumbJsonLd, getSiteUrl } from "@/lib/seo";
import { areaOptions, toComps } from "@/lib/landlord/rent-estimate";
import { BASE, GUIDES, PATHS, UI, guidePath, type Locale } from "@/lib/landlord/content";
import { latestListingDate } from "@/lib/sitemaps";
import { JsonLd } from "@/lib/landlord/JsonLd";
import Link from "@/components/Link";
import { RentCalculator } from "./RentCalculator";

export async function CalculatorPage({ locale }: { locale: Locale }) {
  const t = UI[locale];
  const other: Locale = locale === "vi" ? "en" : "vi";
  const [areas, apartments] = await Promise.all([getAreas(), getApartments()]);
  const comps = toComps(apartments);
  const opts = areaOptions(areas, comps).map((a) => {
    const area = areas.find((x) => x.id === a.id)!;
    return { id: a.id, name: areaDisplayName(area), n: a.n };
  });
  return (
    <div lang={locale} className="min-h-screen bg-foam">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: t.calcTitle,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            inLanguage: locale,
            url: absoluteUrl(PATHS[locale].calc),
            // The estimates come from live listings, so they change when a listing does.
            dateModified: latestListingDate(apartments),
            offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
            provider: { "@id": `${getSiteUrl()}/#organization` },
          },
          breadcrumbJsonLd([
            { name: t.breadcrumbHome, path: "/" },
            { name: t.hubCrumb, path: BASE[locale] },
            { name: t.toolsCalcTitle, path: PATHS[locale].calc },
          ]),
        ]}
      />
      <SectionHero variant="page" title={t.calcTitle} subtitle={t.calcSubtitle} />
      <Section bg="bg-foam" className="!pt-0">
        <div className="mx-auto max-w-6xl">
          <RentCalculator locale={locale} areas={opts} comps={comps} />
          <ul className="mt-12 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {GUIDES.filter((g) => ["pricing", "rent-or-sell"].includes(g.id)).map((g) => (
              <li key={g.id}>
                <Link href={guidePath(g, locale)} className="font-medium text-ocean hover:text-ocean-deep">
                  {g[locale].title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </div>
  );
}
