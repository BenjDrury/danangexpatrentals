import type { Apartment } from "types";
import { apartmentPath } from "@/lib/area-utils";
import { absoluteUrl } from "@/lib/seo";

/** The homes on a page as a structured list. `dateModified` is when a listing last changed, never when the page was built. */
export function homeListJsonLd(o: {
  name: string;
  path: string;
  homes: Apartment[];
  /** All homes in the list, on every page of it. */
  total: number;
  offset?: number;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: o.name,
    url: absoluteUrl(o.path),
    inLanguage: "en",
    ...(o.dateModified ? { dateModified: o.dateModified } : {}),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: o.total,
      itemListElement: o.homes.map((h, i) => ({
        "@type": "ListItem",
        position: (o.offset ?? 0) + i + 1,
        item: {
          "@type": "Offer",
          url: absoluteUrl(apartmentPath(h)),
          ...(h.price_usd ? { price: h.price_usd, priceCurrency: "USD" } : {}),
          itemOffered: {
            "@type": h.property_type === "house" || h.property_type === "villa" ? "House" : "Apartment",
            name: h.title,
            numberOfBedrooms: h.bedrooms,
            ...(h.size_sqm != null ? { floorSize: { "@type": "QuantitativeValue", value: h.size_sqm, unitCode: "MTK" } } : {}),
          },
        },
      })),
    },
  };
}

/** When a listing in this list was last posted or confirmed. */
export function lastListingUpdate(homes: Pick<Apartment, "last_validity_check" | "updated_at">[]): string | undefined {
  return homes
    .map((h) => h.last_validity_check ?? h.updated_at)
    .filter((d): d is string => Boolean(d))
    .reduce<string | undefined>((best, d) => (!best || Date.parse(d) > Date.parse(best) ? d : best), undefined);
}
