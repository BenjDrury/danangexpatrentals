"use client";

import { useSyncExternalStore } from "react";

export type Lang = "en" | "vi";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  return () => observer.disconnect();
}

/** Current UI language. Use for attributes (placeholder, aria-label, <option>) where <T> can't be used. */
export function useLang(): Lang {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.lang === "vi" ? "vi" : "en"),
    () => "en",
  );
}

/** Pick a string by language: `const t = usePick(); t("Search", "Tìm kiếm")`. */
export function usePick() {
  const lang = useLang();
  return (en: string, vi: string) => (lang === "vi" ? vi : en);
}
