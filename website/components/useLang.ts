"use client";

import { usePathname } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";
import { useTr } from "@/components/LangProvider";
import { pathLang, toLangPath, type Lang } from "@/lib/i18n";

export type { Lang };

// One shared observer: a guide page renders hundreds of <T> strings.
const listeners = new Set<() => void>();
let observer: MutationObserver | null = null;

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  if (!observer) {
    observer = new MutationObserver(() => listeners.forEach((l) => l()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  return () => {
    listeners.delete(onChange);
  };
}

/** Current UI language. Use for attributes (placeholder, aria-label, <option>) where <T> can't be used. */
export function useLang(): Lang {
  const fromPath = pathLang(usePathname());
  const preferred = useSyncExternalStore<Lang>(
    subscribe,
    () => (document.documentElement.lang === "vi" ? "vi" : "en"),
    () => "en",
  );
  // A /vi or /ko address has that language for everyone, in the server HTML too, so search engines can read it.
  return fromPath === "en" ? preferred : fromPath;
}

/** Pick a string by language: `const t = usePick(); t("Search", "Tìm kiếm")`. */
export function usePick() {
  const lang = useLang();
  const tr = useTr();
  return (en: string, vi: string) => (lang === "vi" ? vi : lang === "en" ? en : tr(en));
}

/** Turns an English path into the address in the page's language. */
export function useLocalPath() {
  const lang = pathLang(usePathname());
  return useCallback((path: string) => toLangPath(path, lang), [lang]);
}
