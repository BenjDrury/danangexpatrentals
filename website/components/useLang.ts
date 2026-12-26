"use client";

import { usePathname } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";
import { isViPath, toViPath } from "@/lib/i18n";

export type Lang = "en" | "vi";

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
  const viPage = isViPath(usePathname());
  const preferred = useSyncExternalStore<Lang>(
    subscribe,
    () => (document.documentElement.lang === "vi" ? "vi" : "en"),
    () => "en",
  );
  // A /vi address is Vietnamese for everyone, in the server HTML too, so search engines can read it.
  return viPage ? "vi" : preferred;
}

/** Pick a string by language: `const t = usePick(); t("Search", "Tìm kiếm")`. */
export function usePick() {
  const lang = useLang();
  return (en: string, vi: string) => (lang === "vi" ? vi : en);
}

/** Turns an English path into the address in the page's language. */
export function useLocalPath() {
  const vi = isViPath(usePathname());
  return useCallback((path: string) => (vi ? toViPath(path) : path), [vi]);
}
