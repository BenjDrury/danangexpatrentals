"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { LANG_COOKIE, langInfo, pathLang } from "@/lib/i18n";

/** Keeps <html lang> right when moving between languages without a page load. */
export function LangSync() {
  const pathname = usePathname();
  useEffect(() => {
    const lang = pathLang(pathname);
    const prefersVi = lang === "en" && new RegExp(`(?:^|; )${LANG_COOKIE}=vi`).test(document.cookie);
    document.documentElement.lang = prefersVi ? "vi" : langInfo(lang).code;
  }, [pathname]);
  return null;
}
