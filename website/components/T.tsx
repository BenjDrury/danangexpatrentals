import type { ReactNode } from "react";

/**
 * Bilingual text. Both languages are rendered into the HTML and CSS shows the
 * active one (see globals.css, `html[lang]`). This keeps pages statically
 * cached and means there is never a flash of the wrong language: a tiny script
 * in <head> sets `html[lang]` from the `lang` cookie before first paint.
 * Works in server and client components alike.
 */
export function T({ en, vi }: { en: ReactNode; vi: ReactNode }) {
  return (
    <>
      <span data-l="en">{en}</span>
      <span data-l="vi" lang="vi">
        {vi}
      </span>
    </>
  );
}
