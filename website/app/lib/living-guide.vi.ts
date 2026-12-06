import type { GuideArticle } from "./living-guide";
import { GUIDE_VI_A } from "./guide-vi/a";
import { GUIDE_VI_B } from "./guide-vi/b";
import { GUIDE_VI_C } from "./guide-vi/c";
import { GUIDE_VI_D } from "./guide-vi/d";
import { GUIDE_VI_E } from "./guide-vi/e";

/**
 * Vietnamese overlay for the guides in living-guide.ts. English stays the source of truth (URLs, SEO, structure);
 * each entry mirrors the article's `blocks` by index and only carries the translatable text fields. Prices, hrefs
 * and other non-text values come from the English block. `scripts/check-guide-vi.mjs`-style parity is enforced by
 * the type below plus a runtime check in dev.
 */
export type GuideArticleVi = {
  title: string;
  hubLabel: string;
  summary: string;
  description: string;
  heroAlt?: string;
  // Sparse mirror of GuideArticle["blocks"]: same order, only text fields.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  blocks: any[];
};

export type GuideVi = Record<string, GuideArticleVi>;

const ALL: GuideVi = { ...GUIDE_VI_A, ...GUIDE_VI_B, ...GUIDE_VI_C, ...GUIDE_VI_D, ...GUIDE_VI_E };

export function getGuideVi(slug: string): GuideArticleVi | undefined {
  return ALL[slug];
}

export type { GuideArticle };
