import { browseMetadata, type BrowseSearchParams } from "@/app/apartments/load";
import { isMoreLang } from "@/lib/i18n";

export { default } from "@/app/apartments/page";

type Props = { params: Promise<{ lang: string }>; searchParams: BrowseSearchParams };

export async function generateMetadata({ params, searchParams }: Props) {
  const { lang } = await params;
  return isMoreLang(lang) ? browseMetadata(searchParams, lang) : {};
}
