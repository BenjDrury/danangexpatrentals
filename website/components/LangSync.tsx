"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { LANG_COOKIE, isViPath } from "@/lib/i18n";

/** Keeps <html lang> right when moving between English and Vietnamese addresses without a page load. */
export function LangSync() {
  const pathname = usePathname();
  useEffect(() => {
    const prefersVi = new RegExp(`(?:^|; )${LANG_COOKIE}=vi`).test(document.cookie);
    document.documentElement.lang = isViPath(pathname) || prefersVi ? "vi" : "en";
  }, [pathname]);
  return null;
}
