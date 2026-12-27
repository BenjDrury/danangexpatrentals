"use client";

import { capture } from "@/lib/analytics";
import { usePathname, useRouter } from "next/navigation";
import { LANGS, LANG_COOKIE, langInfo, pathLang, toEnPath, toLangPath, type Lang } from "@/lib/i18n";
import { useLang } from "./useLang";

/** Always-visible language menu for the header (desktop + mobile). */
export function LanguageToggle({ source = "nav" }: { source?: string }) {
  const lang = useLang();
  const pathname = usePathname() ?? "/";
  const router = useRouter();

  function choose(next: Lang) {
    if (next === lang) return;
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    capture("language_switched", { to: next, source });
    const english = toEnPath(pathname);
    let target = toLangPath(english, next);
    // Pages that exist only in English and Vietnamese: start on the home page of the chosen language.
    if (pathLang(target) !== next && next !== "vi") target = toLangPath("/", next);
    if (target !== pathname) router.push(target + (target === "/" || toEnPath(target) !== english ? "" : window.location.search));
    if (next === "en" || next === "vi") document.documentElement.lang = langInfo(next).code;
  }

  return (
    <span className="relative inline-flex h-9 shrink-0 items-center">
      <svg className="pointer-events-none absolute left-2.5 h-4 w-4 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
      </svg>
      <select
        aria-label="Language / Ngôn ngữ"
        value={lang}
        onChange={(e) => choose(e.target.value as Lang)}
        className="h-9 cursor-pointer appearance-none rounded-lg border border-line bg-white/70 pl-8 pr-8 text-sm font-medium text-charcoal focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean/40"
      >
        {LANGS.map((l) => (
          <option key={l.lang} value={l.lang} lang={l.code}>
            {l.name}
          </option>
        ))}
      </select>
    </span>
  );
}
