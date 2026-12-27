/**
 * Real per-language addresses: /areas is English, /vi/areas Vietnamese, /ko/areas Korean. All render the same page
 * component; useLang() picks the language from the address. Pages not listed here have one address, and visitors who
 * prefer Vietnamese get the text swapped in the browser.
 *
 * Vietnamese text sits next to the English in the code. The other languages are dictionaries in lib/lang.
 */
export const MORE_LANGS = ["ko", "ru", "zh", "fr", "de", "es"] as const;
export type MoreLang = (typeof MORE_LANGS)[number];
export type Lang = "en" | "vi" | MoreLang;

/** Names as speakers write them, and the codes for <html lang>, hreflang and social cards. */
export const LANGS: { lang: Lang; name: string; code: string; og: string }[] = [
  { lang: "en", name: "English", code: "en", og: "en_US" },
  { lang: "vi", name: "Tiếng Việt", code: "vi", og: "vi_VN" },
  { lang: "ko", name: "한국어", code: "ko", og: "ko_KR" },
  { lang: "ru", name: "Русский", code: "ru", og: "ru_RU" },
  { lang: "zh", name: "简体中文", code: "zh-Hans", og: "zh_CN" },
  { lang: "fr", name: "Français", code: "fr", og: "fr_FR" },
  { lang: "de", name: "Deutsch", code: "de", og: "de_DE" },
  { lang: "es", name: "Español", code: "es", og: "es_ES" },
];

export const langInfo = (lang: Lang) => LANGS.find((l) => l.lang === lang) ?? LANGS[0];
export const isMoreLang = (value: string): value is MoreLang => (MORE_LANGS as readonly string[]).includes(value);

/** Remembers the visitor's own choice, or a Vietnamese browser. */
export const LANG_COOKIE = "ui_lang";

const VI_PAGES = /^\/(apartments|areas|areas\/[^/.]+|avoid-scams|contact|faq|how-it-works|why-us|moving-guide|moving-guide\/[^/.]+)?$/;
const MORE_PAGES = /^\/(apartments|areas|areas\/[^/.]+|avoid-scams|contact|faq|how-it-works|why-us)?$/;
/** Shown in the visitor's language, but only the English address is for search engines: the listing text is English. */
const LISTING = /^\/apartments\/[^/.]+$/;

const split = (path: string) => {
  const i = path.search(/[?#]/);
  return i < 0 ? [path, ""] : [path.slice(0, i), path.slice(i)];
};

/** The language an address belongs to: "/ko/areas" → "ko", "/areas" → "en". */
export function pathLang(path: string | null | undefined): Lang {
  const first = (path ?? "").split(/[/?#]/)[1] ?? "";
  return first === "vi" || isMoreLang(first) ? first : "en";
}

/** Languages in which this English path has its own address in search engines. */
export function pageLangs(path: string): Lang[] {
  const [p] = split(path);
  return ["en", ...(VI_PAGES.test(p) ? (["vi"] as const) : []), ...(MORE_PAGES.test(p) ? MORE_LANGS : [])];
}

/** "/areas?x=1" in Korean → "/ko/areas?x=1". Paths without an address in that language stay as they are. */
export function toLangPath(path: string, lang: Lang): string {
  if (lang === "en") return path;
  const [p, rest] = split(path);
  const exists = lang === "vi" ? VI_PAGES.test(p) : MORE_PAGES.test(p) || LISTING.test(p);
  return exists ? `/${lang}${p === "/" ? "" : p}${rest}` : path;
}

export function toEnPath(path: string): string {
  const lang = pathLang(path);
  return lang === "en" ? path : path.slice(lang.length + 1) || "/";
}
