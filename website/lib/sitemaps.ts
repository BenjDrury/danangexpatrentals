import { getAllGuideSlugs } from "@/app/lib/living-guide";
import { getApartments, getAreas } from "@/lib/data";
import { apartmentPath, areaPath } from "@/lib/area-utils";
import { homeFacts } from "@/lib/home-facts";
import { LANDING_QUERIES, browseLink } from "@/lib/apartment-search-params";
import { isLocalized, toViPath } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/seo";
import { GUIDES, PATHS, BASE, guidePath } from "@/lib/landlord/content";
import { areaBedroomStats, toComps } from "@/lib/landlord/rent-estimate";
import { areaSlug } from "@/lib/area-utils";

/** Bump when static page copy meaningfully changes (used as their lastmod). */
const STATIC_CONTENT_UPDATED = "2026-12-06";
const LEGAL_CONTENT_UPDATED = "2026-12-24";

type Entry = {
  path: string;
  lastmod?: string;
  changefreq: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
};

const CORE_PAGES: Entry[] = [
  { path: "/", changefreq: "daily", priority: 1 },
  { path: "/apartments", changefreq: "daily", priority: 0.9 },
  { path: "/areas", changefreq: "weekly", priority: 0.9 },
  { path: "/how-it-works", changefreq: "monthly", priority: 0.7 },
  { path: "/why-us", changefreq: "monthly", priority: 0.7 },
  { path: "/avoid-scams", changefreq: "monthly", priority: 0.75 },
  { path: "/faq", changefreq: "monthly", priority: 0.7 },
  { path: "/contact", changefreq: "monthly", priority: 0.6 },
  { path: "/partners", changefreq: "monthly", priority: 0.7 },
  { path: "/partners/apply", changefreq: "monthly", priority: 0.7 },
  { path: "/privacy", lastmod: LEGAL_CONTENT_UPDATED, changefreq: "yearly", priority: 0.2 },
  { path: "/terms", lastmod: LEGAL_CONTENT_UPDATED, changefreq: "yearly", priority: 0.2 },
];

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function iso(d?: string): string | undefined {
  if (!d) return undefined;
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? undefined : t.toISOString();
}

export function latestListingDate(list: { last_validity_check?: string | null; updated_at?: string }[]): string | undefined {
  let best: string | undefined;
  for (const l of list) {
    const d = iso(l.last_validity_check ?? l.updated_at);
    if (d && (!best || d > best)) best = d;
  }
  return best;
}

function urlset(entries: Entry[]): string {
  const base = getSiteUrl();
  const body = entries
    .flatMap((e) => (isLocalized(e.path) ? [e, { ...e, path: toViPath(e.path), priority: Math.max(0.1, e.priority - 0.2) }] : [e]))
    .map(
      (e) =>
        `<url><loc>${esc(`${base}${e.path === "/" ? "" : e.path}`)}</loc>` +
        `<lastmod>${e.lastmod ?? STATIC_CONTENT_UPDATED}</lastmod>` +
        `<changefreq>${e.changefreq}</changefreq><priority>${Number(e.priority.toFixed(2))}</priority></url>`
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
}

export const SITEMAP_FILES = [
  "pages.xml",
  "apartments.xml",
  "areas.xml",
  "moving-guide.xml",
  "landlords.xml",
] as const;

export async function buildSitemap(file: string): Promise<string | null> {
  switch (file) {
    case "pages.xml": {
      // Pages fed by listings change when listings do; the rest use the date their copy last changed.
      const latest = latestListingDate(await getApartments());
      return urlset([
        ...CORE_PAGES.map((e) =>
          ["/", "/apartments", "/areas"].includes(e.path) && latest ? { ...e, lastmod: latest } : e
        ),
        ...LANDING_QUERIES.map((q) => ({
          path: browseLink(q, []),
          lastmod: latest,
          changefreq: "daily" as const,
          priority: 0.8,
        })),
      ]);
    }
    case "apartments.xml": {
      const apartments = await getApartments();
      return urlset(
        apartments.map((a) => ({
          path: apartmentPath(a),
          lastmod: iso(a.last_validity_check ?? a.updated_at ?? a.created_at),
          changefreq: "daily" as const,
          priority: 0.85,
        }))
      );
    }
    case "areas.xml": {
      const [areas, listings] = await Promise.all([getAreas(), getApartments()]);
      return urlset(
        areas.flatMap((a) => {
          const homes = listings.filter((l) => l.area_id === a.id);
          const lastmod = latestListingDate(homes) ?? iso(a.created_at);
          return [
            { path: areaPath(a), lastmod, changefreq: "daily" as const, priority: 0.8 },
            // "Studio apartments for rent in Son Tra": only sizes with enough homes.
            ...homeFacts(homes).rows.map((r) => ({
              path: browseLink({ areaId: a.id, unitType: r.unitType }, areas),
              lastmod,
              changefreq: "daily" as const,
              priority: 0.8,
            })),
          ];
        })
      );
    }
    case "moving-guide.xml":
      return urlset([
        { path: "/moving-guide", changefreq: "weekly", priority: 0.8 },
        { path: "/moving-guide/coworking", changefreq: "weekly", priority: 0.7 },
        { path: "/moving-guide/activities", changefreq: "weekly", priority: 0.7 },
        ...getAllGuideSlugs().map((slug) => ({
          path: `/moving-guide/${slug}`,
          changefreq: "monthly" as const,
          priority: 0.75,
        })),
      ]);
    case "landlords.xml": {
      const [areas, listings] = await Promise.all([getAreas(), getApartments()]);
      const comps = toComps(listings);
      const priced = areas.filter((a) => areaBedroomStats(comps, a.id).length > 0);
      const latest = latestListingDate(listings);
      const entries: Entry[] = [];
      for (const l of ["vi", "en"] as const) {
        const hub = l === "vi" ? 0.85 : 0.6;
        entries.push(
          { path: BASE[l], changefreq: "monthly", priority: hub },
          ...(l === "vi" ? [{ path: "/chu-nha/dang-ky", changefreq: "monthly" as const, priority: 0.75 }] : []),
          { path: PATHS[l].calc, changefreq: "weekly", priority: hub },
          { path: PATHS[l].guides, changefreq: "monthly", priority: hub - 0.1 },
          { path: PATHS[l].prices, lastmod: latest, changefreq: "weekly", priority: hub - 0.1 },
          ...GUIDES.map((g) => ({ path: guidePath(g, l), lastmod: g.updated, changefreq: "monthly" as const, priority: hub - 0.1 })),
          ...priced.map((a) => ({ path: `${PATHS[l].prices}/${areaSlug(a)}`, lastmod: latest, changefreq: "weekly" as const, priority: hub - 0.2 })),
        );
      }
      return urlset(entries);
    }
    default:
      return null;
  }
}

export function buildSitemapIndex(): string {
  const base = getSiteUrl();
  const now = new Date().toISOString();
  const body = SITEMAP_FILES.map(
    (f) => `<sitemap><loc>${base}/sitemaps/${f}</loc><lastmod>${now}</lastmod></sitemap>`
  ).join("");
  return `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</sitemapindex>`;
}

export const XML_HEADERS = {
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
};
