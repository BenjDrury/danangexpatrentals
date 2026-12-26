"use client";

import type { ReactNode } from "react";
import { useLang } from "@/components/useLang";

/**
 * Bilingual text. The server HTML carries one language: Vietnamese on /vi pages, English
 * elsewhere, so search engines and AI crawlers never read two run together. For visitors who
 * prefer Vietnamese on an English address it swaps in after hydration; until then `html[lang="vi"]` keeps the English hidden (globals.css),
 * so Vietnamese visitors don't see it flash.
 */
export function T({ en, vi }: { en: ReactNode; vi: ReactNode }) {
  return useLang() === "vi" ? <span lang="vi">{vi}</span> : <span data-t>{en}</span>;
}
