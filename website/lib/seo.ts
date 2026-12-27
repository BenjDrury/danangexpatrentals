import type { Metadata } from "next";
import { LANGS, langInfo, pageLangs, toLangPath, type Lang } from "@/lib/i18n";
import { WHATSAPP_DIGITS, WHATSAPP_URL } from "@/app/lib/contact-links";

export const SITE_NAME = "Da Nang Expat Rentals";
export const SITE_TAGLINE = "homes for rent for foreigners";
export const PRODUCTION_SITE_URL = "https://danangexpatrentals.com";

export const DEFAULT_DESCRIPTION =
  "Apartments and houses for rent in Da Nang and Hoi An, for foreigners. Homes from local agents and owners in one list. Free for renters.";

/** What we are, in the same words everywhere: /why-us, llms.txt, the Markdown home page, Organization data. */
export const SERVICE_DESCRIPTION = {
  en: "Da Nang Expat Rentals is a free website for foreigners who want to rent a home in Da Nang or Hoi An, Vietnam. It puts homes from local agents and owners in one list. When you ask about a home, we ask the agent if it is still free and put you in touch. You view the home, check the owner’s papers, and sign with the owner or their agent.",
  vi: "Da Nang Expat Rentals là trang web miễn phí cho người nước ngoài muốn thuê nhà ở Đà Nẵng hoặc Hội An. Trang gom nhà của môi giới và chủ nhà địa phương vào một danh sách. Khi bạn hỏi về một căn, chúng tôi hỏi môi giới xem nhà còn trống không và kết nối hai bên. Bạn đi xem nhà, kiểm tra giấy tờ của chủ nhà và ký hợp đồng với chủ nhà hoặc môi giới của họ.",
};

/** Default social/SEO preview image (`public/og-default.jpg`, 1200×630). */
export const DEFAULT_OG_IMAGE_PATH = "/og-default.jpg";
export const DEFAULT_OG_IMAGE_WIDTH = 1200;
export const DEFAULT_OG_IMAGE_HEIGHT = 630;

/**
 * Public site origin for canonicals, sitemap, OG, and JSON-LD.
 * Never use per-deployment VERCEL_URL — that breaks production SEO.
 */
export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  // Stable production hostname on Vercel (custom domain or project production URL).
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.replace(/\/$/, "");
  if (vercelProd) {
    return vercelProd.startsWith("http") ? vercelProd : `https://${vercelProd}`;
  }

  return PRODUCTION_SITE_URL;
}

/** Resolve a site path or absolute URL to an absolute URL. */
export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${getSiteUrl()}${path}`;
}

export function truncateMeta(text: string, max = 160): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).trimEnd()}…`;
}

function shareTitle(title: string): string {
  return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
}

export type BuildPageMetadataOptions = {
  title: string;
  description: string;
  /** Canonical path, e.g. `/apartments/abc`. */
  path?: string;
  /** Absolute or site-relative image URL. Falls back to the default hero. */
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article";
  noIndex?: boolean;
  /** Markdown twin of the page, advertised with rel="alternate". */
  markdownPath?: string;
  /** When true, allow following links but do not index (e.g. paginated lists). */
  noIndexFollow?: boolean;
  /** `path` is always the English one; "ko" gives the /ko address. */
  lang?: Lang;
};

/**
 * Title, description, canonical, Open Graph, and Twitter card metadata.
 * Always includes a share image so social previews never look blank.
 */
/** The addresses of one page in each language, for hreflang. Undefined when the page has only one. */
export function languageUrls(path: string): Record<string, string> | undefined {
  const langs = pageLangs(path);
  if (langs.length < 2) return undefined;
  return { ...Object.fromEntries(langs.map((l) => [langInfo(l).code, absoluteUrl(toLangPath(path, l))])), "x-default": absoluteUrl(path) };
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  type = "website",
  noIndex,
  noIndexFollow,
  markdownPath,
  lang = "en",
}: BuildPageMetadataOptions): Metadata {
  const desc = truncateMeta(description);
  const imageUrl = absoluteUrl(
    image && image.trim() ? image.trim() : DEFAULT_OG_IMAGE_PATH
  );
  const canonical = path ? absoluteUrl(pageLangs(path).includes(lang) ? toLangPath(path, lang) : path) : undefined;
  // Tells search engines the two addresses are one page in two languages.
  const languages = path ? languageUrls(path) : undefined;
  const socialTitle = shareTitle(title);
  const robots =
    noIndex || noIndexFollow
      ? { index: false, follow: !noIndex }
      : undefined;

  return {
    title,
    description: desc,
    alternates:
      canonical || markdownPath
        ? {
            ...(canonical ? { canonical } : {}),
            ...(languages ? { languages } : {}),
            ...(markdownPath ? { types: { "text/markdown": markdownPath } } : {}),
          }
        : undefined,
    robots,
    openGraph: {
      title: socialTitle,
      description: desc,
      url: canonical,
      siteName: SITE_NAME,
      locale: langInfo(lang).og,
      type,
      images: [
        {
          url: imageUrl,
          width: DEFAULT_OG_IMAGE_WIDTH,
          height: DEFAULT_OG_IMAGE_HEIGHT,
          alt: imageAlt ?? title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: desc,
      images: [imageUrl],
    },
  };
}

export type BreadcrumbItem = { name: string; path: string };

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Who writes the guides: the visible byline and the Article author. First name only, as agreed. */
export const GUIDE_AUTHOR = "Benji";

export function articleJsonLd({
  title,
  description,
  path,
  image,
  dateModified,
  datePublished,
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  dateModified?: string;
  datePublished?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: truncateMeta(description),
    mainEntityOfPage: absoluteUrl(path),
    url: absoluteUrl(path),
    image: absoluteUrl(image && image.trim() ? image.trim() : DEFAULT_OG_IMAGE_PATH),
    author: {
      "@type": "Person",
      name: GUIDE_AUTHOR,
      url: absoluteUrl("/why-us"),
      worksFor: { "@id": `${getSiteUrl()}/#organization` },
    },
    publisher: {
      "@type": "Organization",
      "@id": `${getSiteUrl()}/#organization`,
      name: SITE_NAME,
      url: getSiteUrl(),
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/icon-512.png"),
      },
    },
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
  };
}

export function faqPageJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/** Official profile URLs (Facebook page, Instagram, etc.) — fill in to emit `sameAs`. */
const SOCIAL_PROFILES: string[] = (process.env.NEXT_PUBLIC_SOCIAL_PROFILES ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

/** Partner programme: realtors, agents and owners can apply to list with us. */
export function partnerProgramJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${getSiteUrl()}/partners#service`,
    name: "Partner programme for real estate agents, brokers and property owners",
    serviceType: "Rental listing partnership",
    description:
      "Realtors, agents, property managers and owners in Da Nang can apply to work with Da Nang Expat Rentals directly. We introduce international renters to partners with available apartments; approved partners list in Partner Studio.",
    provider: { "@id": `${getSiteUrl()}/#organization` },
    areaServed: { "@type": "City", name: "Da Nang", addressCountry: "VN" },
    audience: {
      "@type": "BusinessAudience",
      audienceType: "Real estate agents, brokers, property managers and landlords",
    },
    url: absoluteUrl("/partners"),
    potentialAction: {
      "@type": "ApplyAction",
      name: "Apply to partner with Da Nang Expat Rentals",
      target: absoluteUrl("/partners/apply"),
    },
  };
}

/** Tells Google which name to show for the site. */
export function webSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${getSiteUrl()}/#website`,
    name: SITE_NAME,
    alternateName: "DN Expat Rentals",
    url: getSiteUrl(),
    inLanguage: LANGS.map((l) => l.code),
    publisher: { "@id": `${getSiteUrl()}/#organization` },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    additionalType: "https://schema.org/RealEstateAgent",
    "@id": `${getSiteUrl()}/#organization`,
    name: SITE_NAME,
    url: getSiteUrl(),
    description: SERVICE_DESCRIPTION.en,
    areaServed: {
      "@type": "City",
      name: "Da Nang",
      addressCountry: "VN",
    },
    image: absoluteUrl(DEFAULT_OG_IMAGE_PATH),
    logo: absoluteUrl("/icon-512.png"),
    ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {}),
    ...(WHATSAPP_URL
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer service",
            url: WHATSAPP_URL,
            ...(WHATSAPP_DIGITS
              ? { telephone: `+${WHATSAPP_DIGITS}` }
              : {}),
            availableLanguage: ["English"],
            areaServed: "VN",
          },
        }
      : {}),
  };
}
