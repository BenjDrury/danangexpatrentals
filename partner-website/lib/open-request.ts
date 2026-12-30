import type { OpenRequest } from "types";
import { parseBudgetUsd, parseMoveDate, parseStayMonths } from "@/lib/lead-fit";

/** One request of a person, with the home it is about. */
export type RequestFacts = {
  createdAt: string;
  areaId: string | null;
  budget: string | null;
  moveDate: string | null;
  stay: string | null;
  home: { priceUsd: number | null; bedrooms: number | null } | null;
};

const down = (n: number, step: number) => Math.floor(n / step) * step;
const up = (n: number, step: number) => Math.ceil(n / step) * step;

function moveMonth(r: RequestFacts, now: Date): string | null {
  const day = parseMoveDate(r.moveDate, new Date(r.createdAt));
  if (!day) return null;
  return day <= now.toISOString().slice(0, 10) ? "now" : day.slice(0, 7);
}

function stayRange(text: string | null): OpenRequest["stay"] {
  const months = parseStayMonths(text);
  if (months == null) return null;
  return months < 2 ? "short" : months <= 3 ? "medium" : months <= 6 ? "half" : "long";
}

/** The budget in USD. Nothing for other currencies: the reader knows dollars and dong only. */
export function readBudget(text: string | null, usdVndRate: number): { min?: number; max?: number } {
  return /€|eur|£|gbp|won|rub|yen/i.test(text ?? "") ? {} : parseBudgetUsd(text, usdVndRate);
}

function budgetRange(text: string | null, usdVndRate: number): OpenRequest["budget"] {
  const { min, max } = readBudget(text, usdVndRate);
  if (min == null && max == null) return null;
  return { min: min == null || min === max ? null : down(min, 50), max: max == null ? null : up(max, 50) };
}

/** Everything one person asked for, as a visitor may see it. Newest request first. */
export function toOpenRequest(requests: RequestFacts[], usdVndRate: number, now = new Date()): OpenRequest | null {
  const areas = [...new Set(requests.flatMap((r) => (r.areaId ? [r.areaId] : [])))].slice(0, 3);
  if (!areas.length) return null;
  const first = <T>(read: (r: RequestFacts) => T | null): T | null => {
    for (const r of requests) {
      const v = read(r);
      if (v != null) return v;
    }
    return null;
  };
  const homes = requests.flatMap((r) => (r.home ? [r.home] : []));
  return {
    areas,
    move: first((r) => moveMonth(r, now)),
    stay: first((r) => stayRange(r.stay)),
    budget: first((r) => budgetRange(r.budget, usdVndRate)),
    homes: homeRange(homes),
  };
}

/** The homes they asked about, rounded so that no single home can be picked out. */
export function homeRange(homes: { priceUsd: number | null; bedrooms: number | null }[]): OpenRequest["homes"] {
  const prices = homes.flatMap((h) => (h.priceUsd && h.priceUsd > 0 ? [h.priceUsd] : []));
  const bedrooms = [...new Set(homes.flatMap((h) => (h.bedrooms == null ? [] : [Math.min(h.bedrooms, 4)])))].sort();
  if (!prices.length && !bedrooms.length) return null;
  return { min: prices.length ? down(Math.min(...prices), 100) : null, max: prices.length ? up(Math.max(...prices) + 1, 100) : null, bedrooms };
}
