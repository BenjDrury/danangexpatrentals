"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isViPath } from "@/lib/i18n";

/** For structured data written in English: search engines want it to match the text on the page. */
export function EnglishOnly({ children }: { children: ReactNode }) {
  return isViPath(usePathname()) ? null : children;
}
