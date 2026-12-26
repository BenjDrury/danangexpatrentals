import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { Section, SectionHero } from "@/app/components/sections";
import { CtaButton } from "@/app/components/CtaButton";
import { getApartments, getAreas } from "@/lib/data";
import { areaDisplayName, areaSlug } from "@/lib/area-utils";
import { breadcrumbJsonLd } from "@/lib/seo";
import { areaBedroomStats, formatVndShort, toComps } from "@/lib/landlord/rent-estimate";
import { BASE, PATHS, UI, type Locale, applyHref } from "@/lib/landlord/content";
import { JsonLd } from "@/lib/landlord/JsonLd";

export async function priceAreas() {
  const [areas, apartments] = await Promise.all([getAreas(), getApartments()]);
  const comps = toComps(apartments);
  return areas
    .map((a) => ({ area: a, slug: areaSlug(a), name: areaDisplayName(a), stats: areaBedroomStats(comps, a.id) }))
    .filter((x) => x.stats.length > 0);
}

export async function PricesIndex({ locale }: { locale: Locale }) {
  const t = UI[locale];
  const other: Locale = locale === "vi" ? "en" : "vi";
  const rows = await priceAreas();
  return (
    <div lang={locale} className="min-h-screen bg-foam">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t.breadcrumbHome, path: "/" },
            { name: t.hubCrumb, path: BASE[locale] },
            { name: t.toolsPricesTitle, path: PATHS[locale].prices },
          ]),
        ]}
      />
      <SectionHero variant="page" title={t.pricesIndexTitle} subtitle={t.pricesIndexSub} />
      <Section bg="bg-foam" className="!pt-0">
        <ul className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
          {rows.map((r) => (
            <li key={r.slug}>
              <Link href={`${PATHS[locale].prices}/${r.slug}`} className="block h-full rounded-soft border border-line bg-white p-5 transition hover:border-ocean/50">
                <span className="font-semibold text-charcoal">{r.name}</span>
                <span className="mt-2 block text-sm text-muted">
                  {r.stats.map((s) => `${t.bedroomsLabel(s.bedrooms)}: ${formatVndShort(s.mid, locale)}`).join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-8 max-w-4xl text-xs text-muted">{t.method}</p>
      </Section>
    </div>
  );
}

export async function AreaPricePage({ locale, slug }: { locale: Locale; slug: string }) {
  const t = UI[locale];
  const other: Locale = locale === "vi" ? "en" : "vi";
  const row = (await priceAreas()).find((r) => r.slug === slug);
  if (!row) notFound();
  const path = `${PATHS[locale].prices}/${row.slug}`;
  return (
    <div lang={locale} className="min-h-screen bg-foam">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t.breadcrumbHome, path: "/" },
            { name: t.hubCrumb, path: BASE[locale] },
            { name: t.toolsPricesTitle, path: PATHS[locale].prices },
            { name: row.name, path },
          ]),
        ]}
      />
      <SectionHero variant="page" title={t.areaPriceTitle(row.name)} subtitle={t.areaPriceSub(row.name)} />
      <Section bg="bg-foam" className="!pt-0">
        <div className="mx-auto max-w-3xl">
          <div className="overflow-x-auto rounded-soft border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-sand/50 text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">{locale === "vi" ? "Loại" : "Type"}</th>
                  <th className="px-4 py-3 font-medium">{t.low}</th>
                  <th className="px-4 py-3 font-medium">{t.typical}</th>
                  <th className="px-4 py-3 font-medium">{t.high}</th>
                  <th className="px-4 py-3 font-medium">{locale === "vi" ? "Số tin" : "Listings"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {row.stats.map((s) => (
                  <tr key={s.bedrooms}>
                    <td className="px-4 py-3 font-medium text-charcoal">{t.bedroomsLabel(s.bedrooms)}</td>
                    <td className="px-4 py-3">{formatVndShort(s.low, locale)}</td>
                    <td className="px-4 py-3 font-semibold text-charcoal">{formatVndShort(s.mid, locale)}</td>
                    <td className="px-4 py-3">{formatVndShort(s.high, locale)}</td>
                    <td className="px-4 py-3 text-muted">{s.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted">
            {t.method} ({t.perMonth.replace("/", "")})
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <CtaButton href={PATHS[locale].calc} variant="primary" event="landlord_calc_cta_clicked" eventProps={{ locale, source: "area_prices" }}>
              {t.ctaCalc}
            </CtaButton>
            <CtaButton href={applyHref(locale)} variant="secondary" event="landlord_apply_clicked" eventProps={{ locale, source: "area_prices" }}>
              {t.cta}
            </CtaButton>
          </div>
        </div>
      </Section>
    </div>
  );
}
