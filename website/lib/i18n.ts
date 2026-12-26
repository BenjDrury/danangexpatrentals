/**
 * Real per-language addresses: /areas is English, /vi/areas is Vietnamese. Both render the same page component;
 * useLang() picks the language from the address. Pages not listed here have one address, and visitors who prefer
 * Vietnamese get the text swapped in the browser.
 */
export const VI_PREFIX = "/vi";

/** Remembers the visitor's own choice, or a Vietnamese browser. */
export const LANG_COOKIE = "ui_lang";

const LOCALIZED =
  /^\/(apartments|areas|areas\/[^/.]+|avoid-scams|contact|faq|how-it-works|why-us|moving-guide|moving-guide\/[^/.]+)?$/;

const split = (path: string) => {
  const i = path.search(/[?#]/);
  return i < 0 ? [path, ""] : [path.slice(0, i), path.slice(i)];
};

export function isViPath(path: string | null | undefined): boolean {
  return path === VI_PREFIX || Boolean(path?.startsWith(`${VI_PREFIX}/`));
}

/** Does this English path have a Vietnamese address? */
export function isLocalized(path: string): boolean {
  return LOCALIZED.test(split(path)[0]);
}

/** "/areas?x=1" → "/vi/areas?x=1". Paths without a Vietnamese address stay as they are. */
export function toViPath(path: string): string {
  if (!isLocalized(path)) return path;
  const [p, rest] = split(path);
  return (p === "/" ? VI_PREFIX : VI_PREFIX + p) + rest;
}

export function toEnPath(path: string): string {
  return isViPath(path) ? path.slice(VI_PREFIX.length) || "/" : path;
}
