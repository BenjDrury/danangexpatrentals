"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { createContext, useContext, type ComponentType, type ReactNode } from "react";
import { langInfo, pathLang, type MoreLang } from "@/lib/i18n";
import { AREA_NAMES } from "@/lib/lang/names";
import { makeTr, type Dict, type Tr } from "@/lib/lang/translate";

const same: Tr = (en) => en;
const TrContext = createContext<Tr>(same);

function provider(dict: Dict, lang: MoreLang) {
  const tr = makeTr(dict, lang, AREA_NAMES);
  return function DictProvider({ children }: { children: ReactNode }) {
    return <TrContext.Provider value={tr}>{children}</TrContext.Provider>;
  };
}

// One file per language: a visitor downloads only the one they read.
const PROVIDERS: Record<MoreLang, ComponentType<{ children: ReactNode }>> = {
  ko: dynamic(() => import("@/lib/lang/ko").then((m) => provider(m.default, "ko"))),
  ru: dynamic(() => import("@/lib/lang/ru").then((m) => provider(m.default, "ru"))),
  zh: dynamic(() => import("@/lib/lang/zh").then((m) => provider(m.default, "zh"))),
  fr: dynamic(() => import("@/lib/lang/fr").then((m) => provider(m.default, "fr"))),
  de: dynamic(() => import("@/lib/lang/de").then((m) => provider(m.default, "de"))),
  es: dynamic(() => import("@/lib/lang/es").then((m) => provider(m.default, "es"))),
};

export function LangProvider({ children }: { children: ReactNode }) {
  const lang = pathLang(usePathname());
  if (lang === "en") return children;
  // The one <html> tag is sent as English and corrected in the browser; this tells readers without JavaScript.
  const page = <div lang={langInfo(lang).code} className="contents">{children}</div>;
  if (lang === "vi") return page;
  const Provider = PROVIDERS[lang];
  return <Provider>{page}</Provider>;
}

/** Translates English text into the page's language; gives the English back on English and Vietnamese pages. */
export const useTr = () => useContext(TrContext);
