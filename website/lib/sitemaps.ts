import { getAllGuideSlugs } from "@/app/lib/living-guide";
import { getApartments, getAreas } from "@/lib/data";
import { apartmentPath, areaPath } from "@/lib/area-utils";
import { getSiteUrl } from "@/lib/seo";

/** Bump when static page copy meaningfully changes (used as their lastmod). */
const STATIC_CONTENT_UPDATED = "2026-12-06";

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
  { path: "/privacy", changefreq: "yearly", priority: 0.2 },
  { path: "/terms", changefreq: "yearly", priority: 0.2 },
];

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function iso(d?: string): string | undefined {
  if (!d) return undefined;
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? undefined : t.toISOString();
}

function urlset(entries: Entry[]): string {
  const base = getSiteUrl();
  const body = entries
    .map(
      (e) =>
        `<url><loc>${esc(`${base}${e.path === "/" ? "" : e.path}`)}</loc>` +
        `<lastmod>${e.lastmod ?? STATIC_CONTENT_UPDATED}</lastmod>` +
        `<changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
}

export const SITEMAP_FILES = [
  "pages.xml",
  "apartments.xml",
  "areas.xml",
  "moving-guide.xml",
] as const;

export async function buildSitemap(file: string): Promise<string | null> {
  switch (file) {
    case "pages.xml":
      return urlset(CORE_PAGES);
    case "apartments.xml": {
      const apartments = await getApartments();
      return urlset(
        apartments.map((a) => ({
          path: apartmentPath(a),
          lastmod: iso(a.updated_at ?? a.created_at),
          changefreq: "daily" as const,
          priority: 0.85,
        }))
      );
    }
    case "areas.xml": {
      const areas = await getAreas();
      return urlset(
        areas.map((a) => ({
          path: areaPath(a),
          lastmod: iso(a.created_at),
          changefreq: "weekly" as const,
          priority: 0.8,
        }))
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
