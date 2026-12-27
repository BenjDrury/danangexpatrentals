import type { NextConfig } from "next";
import { config as loadSecretEnv } from "dotenv";
import {
  apartmentPath,
  areaPath,
  areaSlug,
  areaSlugAliases,
} from "./lib/area-utils";

// Load secrets from .secret.local (gitignored)
loadSecretEnv({ path: ".secret.local" });

async function seoRedirects(): Promise<
  { source: string; destination: string; permanent: boolean }[]
> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];

  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(url, key);
    const redirects: { source: string; destination: string; permanent: boolean }[] =
      [];
    const seen = new Set<string>();

    const pushRedirect = (source: string, destination: string) => {
      if (!source || source === destination || seen.has(source)) return;
      seen.add(source);
      redirects.push({ source, destination, permanent: true });
    };

    const { data: areas } = await supabase
      .from("areas")
      .select("id, name, canonical_area_name")
      .order("id");
    for (const area of areas ?? []) {
      const fields = {
        id: String(area.id),
        name: String(area.name ?? ""),
        canonical_area_name: area.canonical_area_name
          ? String(area.canonical_area_name)
          : null,
      };
      const destination = areaPath(fields);
      const canonical = areaSlug(fields);
      for (const alias of areaSlugAliases(fields)) {
        if (alias === canonical) continue;
        pushRedirect(`/areas/${alias}`, destination);
      }
    }

    const { data: apartments } = await supabase
      .from("apartments")
      .select("id, title, public_slug");
    for (const apt of apartments ?? []) {
      const destination = apartmentPath({
        id: String(apt.id),
        title: apt.title ? String(apt.title) : null,
        public_slug: apt.public_slug ? String(apt.public_slug) : null,
      });
      pushRedirect(`/apartments/${String(apt.id)}`, destination);
    }

    return redirects;
  } catch {
    return [];
  }
}

/** Pages with a Markdown twin at /md/page/<name> (see lib/page-markdown.ts). */
const MARKDOWN_PAGES = [
  ["/", "home"],
  ["/avoid-scams", "avoid-scams"],
  ["/how-it-works", "how-it-works"],
  ["/faq", "faq"],
] as const;

const nextConfig: NextConfig = {
  experimental: {
    staleTimes: { dynamic: 30, static: 180 },
  },
  images: {
    // Vercel bills every resize, so keep them for a month. Uploads get a new address; a re-imported photo may lag.
    minimumCacheTTL: 60 * 60 * 24 * 31,
    // Fewer sizes, fewer resizes: the next size up is used, so nothing gets blurrier.
    deviceSizes: [640, 828, 1200, 1920, 3840],
    imageSizes: [64, 128, 256, 384],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "images.pexels.com", pathname: "/**" },
      { protocol: "https", hostname: "mxjduqjqsgmztnjyfbfv.supabase.co", pathname: "/storage/v1/object/public/**" },
      // Facebook CDN (apartment imports) — regional hosts vary (scontent.*.fbcdn.net)
      { protocol: "https", hostname: "*.fbcdn.net", pathname: "/**" },
      { protocol: "https", hostname: "**.fbcdn.net", pathname: "/**" },
    ],
  },
  async redirects() {
    return seoRedirects();
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Markdown twin: /moving-guide/<slug>.md
        { source: "/moving-guide/:slug.md", destination: "/md/moving-guide/:slug" },
        // Landlord section Markdown twins (Vietnamese and English)
        { source: "/chu-nha.md", destination: "/md/landlord/vi/hub" },
        { source: "/landlords.md", destination: "/md/landlord/en/hub" },
        { source: "/chu-nha/huong-dan/:slug.md", destination: "/md/landlord/vi/:slug" },
        { source: "/landlords/guides/:slug.md", destination: "/md/landlord/en/:slug" },
        ...(["chu-nha", "landlords"] as const).flatMap((base) => {
          const loc = base === "chu-nha" ? "vi" : "en";
          const accept = [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }];
          return [
            { source: `/${base}`, has: accept, destination: `/md/landlord/${loc}/hub` },
            { source: `/${base === "chu-nha" ? "chu-nha/huong-dan" : "landlords/guides"}/:slug`, has: accept, destination: `/md/landlord/${loc}/:slug` },
          ];
        }),
        // Listings, area pages and searches: with .md, or with Accept: text/markdown on the normal URL
        ...["/apartments", "/apartments/:slug", "/areas/:slug"].flatMap((source) => [
          { source: `${source}.md`, destination: `/md${source}` },
          {
            source,
            has: [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }],
            destination: `/md${source}`,
          },
        ]),
        // Content negotiation: Accept: text/markdown on the normal URL
        ...MARKDOWN_PAGES.map(([source, name]) => ({
          source,
          has: [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }],
          destination: `/md/page/${name}`,
        })),
        {
          source: "/moving-guide/:slug",
          has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }],
          destination: "/md/moving-guide/:slug",
        },
      ],
      afterFiles: [
        {
          source: "/ingest/static/:path*",
          destination: "https://eu-assets.i.posthog.com/static/:path*",
        },
        {
          source: "/ingest/array/:path*",
          destination: "https://eu-assets.i.posthog.com/array/:path*",
        },
        {
          source: "/ingest/:path*",
          destination: "https://eu.i.posthog.com/:path*",
        },
      ],
      fallback: [],
    };
  },
  async headers() {
    return [
      ...MARKDOWN_PAGES.map(([source, name]) => ({
        source,
        headers: [
          { key: "Vary", value: "Accept" },
          { key: "Link", value: `</md/page/${name}>; rel="alternate"; type="text/markdown"` },
        ],
      })),
      { source: "/moving-guide/:slug", headers: [{ key: "Vary", value: "Accept" }] },
      { source: "/chu-nha", headers: [{ key: "Vary", value: "Accept" }] },
      { source: "/landlords", headers: [{ key: "Vary", value: "Accept" }] },
      { source: "/chu-nha/huong-dan/:slug", headers: [{ key: "Vary", value: "Accept" }] },
      { source: "/landlords/guides/:slug", headers: [{ key: "Vary", value: "Accept" }] },
    ];
  },
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
