import type { MoreLang } from "@/lib/i18n";

/** English text → translation. `{0}`, `{1}` stand for parts that change; those are translated on their own too. */
export type Dict = Record<string, string>;
export type Tr = (en: string) => string;

const norm = (s: string) => s.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
const LOCALE: Record<MoreLang, string> = { ko: "ko-KR", ru: "ru-RU", zh: "zh-CN", fr: "fr-FR", de: "de-DE", es: "es-ES" };
const DATE = /^\d{1,2} (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{4}$/i;
/** Figures, sizes and names in Latin letters read the same everywhere. */
const NEUTRAL = /^[\p{P}\p{S}\d\s]*(m²|km|k|usd|vnd)?[\p{P}\p{S}\s]*$/iu;

/** Texts without a translation, for scripts/… to list while pages render. */
const logMissing = typeof process !== "undefined" && process.env.LOG_MISSING_TEXT === "1";

export function makeTr(dict: Dict, lang: MoreLang, names: readonly string[] = []): Tr {
  const exact = new Map<string, string>();
  const patterns: { re: RegExp; out: string; weight: number }[] = [];
  for (const [en, text] of Object.entries(dict)) {
    const key = norm(en);
    if (!/\{\d\}/.test(key)) {
      exact.set(key, text);
      continue;
    }
    const re = key.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{\d\}/g, "(.+?)");
    patterns.push({ re: new RegExp(`^${re}$`, "i"), out: text, weight: key.replace(/\{\d\}/g, "").length });
  }
  patterns.sort((a, b) => b.weight - a.weight);
  const keep = new Set(names.map(norm));

  /** Undefined when some part has no translation. */
  function find(en: string, depth = 0): string | undefined {
    const text = en.trim();
    if (!text || NEUTRAL.test(text)) return text;
    const key = norm(text);
    const hit = exact.get(key);
    if (hit !== undefined) return hit;
    if (keep.has(key)) return text;
    if (DATE.test(text)) {
      return new Date(`${text} UTC`).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    }
    if (depth > 4) return undefined;
    const arrow = text.match(/^(←\s*)?([^]*?)(\s*→)?$/);
    if (arrow && (arrow[1] || arrow[3])) {
      const inner = find(arrow[2], depth);
      return inner && `${arrow[1] ?? ""}${inner}${arrow[3] ?? ""}`;
    }
    // Inside a sentence a list goes first: a pattern would take "$340 for a studio, $520 for a 1-bedroom" as one part.
    const list = depth > 0 ? findList(text, depth) : undefined;
    if (list !== undefined) return list;
    const plain = text.replace(/[’‘]/g, "'").replace(/\s+/g, " ");
    for (const { re, out } of patterns) {
      const m = plain.match(re);
      if (m) return out.replace(/\{(\d)\}/g, (_, i) => find(m[Number(i) + 1], depth + 1) ?? m[Number(i) + 1]);
    }
    return depth === 0 ? findList(text, depth) : undefined;
  }

  /** "Pool, gym and balcony": every part must be known, so a sentence never comes out half translated. */
  function findList(text: string, depth: number): string | undefined {
    for (const [sep, join] of [[" · ", " · "], [/, and |, | and /, lang === "zh" ? "，" : ", "]] as [string | RegExp, string][]) {
      const parts = text.split(sep);
      if (parts.length < 2) continue;
      const done = parts.map((p) => find(p, depth + 1));
      if (done.every((p) => p !== undefined)) return done.join(join);
    }
    return undefined;
  }

  return (en) => {
    const found = find(en);
    if (found === undefined && logMissing) console.log(`MISSING\t${lang}\t${JSON.stringify(en)}`);
    return found ?? en;
  };
}
