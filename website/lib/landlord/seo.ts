import type { Metadata } from "next";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo";
import type { Locale } from "./content";

/** Metadata with hreflang alternates between the Vietnamese and English twin. */
export function landlordMetadata(opts: {
  locale: Locale;
  title: string;
  description: string;
  vi: string;
  en: string;
  /** Guides only: the date the text last changed. Marks the page as an article. */
  articleUpdated?: string;
}): Metadata {
  const path = opts.locale === "vi" ? opts.vi : opts.en;
  const base = buildPageMetadata({ title: opts.title, description: opts.description, path });
  return {
    ...base,
    alternates: {
      canonical: absoluteUrl(path),
      languages: {
        vi: absoluteUrl(opts.vi),
        en: absoluteUrl(opts.en),
        "x-default": absoluteUrl(opts.vi),
      },
    },
    openGraph: {
      ...base.openGraph,
      locale: opts.locale === "vi" ? "vi_VN" : "en_US",
      alternateLocale: opts.locale === "vi" ? ["en_US"] : ["vi_VN"],
      ...(opts.articleUpdated ? { type: "article" as const, modifiedTime: opts.articleUpdated } : {}),
    },
  };
}
