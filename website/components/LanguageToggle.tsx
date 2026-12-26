"use client";

import { capture } from "@/lib/analytics";
import { usePathname, useRouter } from "next/navigation";
import { LANG_COOKIE, isLocalized, isViPath, toEnPath, toViPath } from "@/lib/i18n";
import { useLang, type Lang } from "./useLang";

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
    </svg>
  );
}

const OPTIONS: { lang: Lang; short: string; long: string; aria: string }[] = [
  { lang: "en", short: "EN", long: "English", aria: "Switch to English" },
  { lang: "vi", short: "VI", long: "Tiếng Việt", aria: "Chuyển sang tiếng Việt" },
];

/** Always-visible language switch for the header (desktop + mobile). */
export function LanguageToggle({ source = "nav" }: { source?: string }) {
  const lang = useLang();
  const pathname = usePathname() ?? "/";
  const router = useRouter();

  function choose(next: Lang) {
    if (next === lang) return;
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = next;
    capture("language_switched", { to: next, source });
    const { search } = window.location;
    if (next === "vi" && isLocalized(pathname)) router.push(toViPath(pathname) + search);
    if (next === "en" && isViPath(pathname)) router.push(toEnPath(pathname) + search);
  }

  return (
    <div
      role="group"
      aria-label="Language / Ngôn ngữ"
      className="flex h-9 shrink-0 items-center gap-0.5 rounded-lg border border-line bg-white/70 p-0.5"
    >
      {OPTIONS.map((o) => (
        <button
          key={o.lang}
          type="button"
          lang={o.lang}
          data-lang={o.lang}
          aria-label={o.aria}
          aria-pressed={lang === o.lang}
          onClick={() => choose(o.lang)}
          className="lang-btn flex h-8 min-w-[2.25rem] items-center justify-center rounded-md px-2 text-xs font-semibold tracking-wide transition"
        >
          {o.short}
        </button>
      ))}
    </div>
  );
}
