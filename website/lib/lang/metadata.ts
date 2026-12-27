import type { Metadata } from "next";
import { isMoreLang, type Lang } from "@/lib/i18n";
import { serverTr } from "@/lib/lang";
import { buildPageMetadata, type BuildPageMetadataOptions } from "@/lib/seo";

/** An English page's metadata in another language. Title and description come from the dictionaries. */
export function translatedMetadata(lang: Lang, page: BuildPageMetadataOptions): Metadata {
  const tr = serverTr(lang);
  return buildPageMetadata({ ...page, lang, title: tr(page.title), description: tr(page.description) });
}

type LangParams = { params: Promise<{ lang: string }> };

/** `generateMetadata` for a page under app/[lang]. */
export const metadataFor = (page: BuildPageMetadataOptions) => async ({ params }: LangParams) => {
  const { lang } = await params;
  return isMoreLang(lang) ? translatedMetadata(lang, page) : {};
};
