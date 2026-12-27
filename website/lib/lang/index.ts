import type { Lang, MoreLang } from "@/lib/i18n";
import de from "./de";
import es from "./es";
import fr from "./fr";
import ko from "./ko";
import { AREA_NAMES } from "./names";
import ru from "./ru";
import { makeTr, type Tr } from "./translate";
import zh from "./zh";

/** All dictionaries, for titles and descriptions made on the server. In the browser use useTr(), which loads one. */
const DICTS: Record<MoreLang, Record<string, string>> = { ko, ru, zh, fr, de, es };
const cache = new Map<MoreLang, Tr>();

export function serverTr(lang: Lang): Tr {
  if (lang === "en" || lang === "vi") return (en) => en;
  let tr = cache.get(lang);
  if (!tr) cache.set(lang, (tr = makeTr(DICTS[lang], lang, AREA_NAMES)));
  return tr;
}
