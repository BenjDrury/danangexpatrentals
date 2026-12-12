"use client";

import { useSyncExternalStore } from "react";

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
