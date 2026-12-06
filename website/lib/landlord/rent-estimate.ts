import type { Apartment, Area } from "types";
import { apartmentPath } from "@/lib/area-utils";

/** One live listing reduced to what price comparison needs. */
export type Comp = {
  areaId: string;
  bedrooms: number;
  sizeSqm: number | null;
  priceVnd: number;
  path: string;
};

export type Condition = "basic" | "standard" | "premium";

export const CONDITION_FACTOR: Record<Condition, number> = {
  basic: 0.9,
  standard: 1,
  premium: 1.12,
};

const MIN_VND = 2_000_000;
const MAX_VND = 300_000_000;

export function toComps(apartments: Apartment[]): Comp[] {
  const out: Comp[] = [];
  for (const a of apartments) {
    const p = a.price_vnd;
    if (p == null || p < MIN_VND || p > MAX_VND) continue;
    out.push({
      areaId: a.area_id,
      bedrooms: a.bedrooms,
      sizeSqm: a.size_sqm && a.size_sqm > 8 && a.size_sqm < 1000 ? a.size_sqm : null,
      priceVnd: p,
      path: apartmentPath(a),
    });
  }
  return out;
}

export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

/** Round to the nearest 100,000 ₫ — how rents are actually quoted. */
export function roundRent(v: number): number {
  return Math.round(v / 100_000) * 100_000;
}

export type EstimateInput = {
  areaId: string;
  bedrooms: number;
  sizeSqm?: number | null;
  condition?: Condition;
};

export type Estimate = {
  /** Number of listings the figure is based on. */
  sampleSize: number;
  /** area = same area + bedrooms; city = all Da Nang/Hoi An with same bedrooms. */
  basis: "area" | "city" | "none";
  usedSize: boolean;
  low: number;
  mid: number;
  high: number;
  medianPerSqm: number | null;
  confidence: "high" | "medium" | "low" | "none";
  comps: Comp[];
};

const EMPTY: Estimate = {
  sampleSize: 0,
  basis: "none",
  usedSize: false,
  low: 0,
  mid: 0,
  high: 0,
  medianPerSqm: null,
  confidence: "none",
  comps: [],
};

export function estimateRent(all: Comp[], input: EstimateInput): Estimate {
  const factor = CONDITION_FACTOR[input.condition ?? "standard"];
  const sameBeds = all.filter((c) => c.bedrooms === input.bedrooms);
  let pool = sameBeds.filter((c) => c.areaId === input.areaId);
  let basis: Estimate["basis"] = "area";
  if (pool.length < 5) {
    pool = sameBeds;
    basis = "city";
  }
  if (pool.length < 3) return EMPTY;

  const prices = pool.map((c) => c.priceVnd).sort((a, b) => a - b);
  let low = percentile(prices, 0.25);
  let mid = percentile(prices, 0.5);
  let high = percentile(prices, 0.75);

  const size = input.sizeSqm && input.sizeSqm > 8 ? input.sizeSqm : null;
  let usedSize = false;
  let medianPerSqm: number | null = null;

  const sized = pool.filter((c) => c.sizeSqm != null);
  if (sized.length >= 4) {
    const perSqm = sized.map((c) => c.priceVnd / (c.sizeSqm as number)).sort((a, b) => a - b);
    medianPerSqm = percentile(perSqm, 0.5);
    if (size) {
      // Blend the bedroom-level median with a price-per-m² figure for this exact size.
      const bySize = (p: number) => percentile(perSqm, p) * size;
      low = (low + bySize(0.25)) / 2;
      mid = (mid + bySize(0.5)) / 2;
      high = (high + bySize(0.75)) / 2;
      usedSize = true;
    }
  }

  const compsRanked = [...pool]
    .sort((a, b) => {
      if (size) {
        const da = a.sizeSqm ? Math.abs(a.sizeSqm - size) : 9999;
        const db = b.sizeSqm ? Math.abs(b.sizeSqm - size) : 9999;
        if (da !== db) return da - db;
      }
      return Math.abs(a.priceVnd - mid) - Math.abs(b.priceVnd - mid);
    })
    .slice(0, 5);

  const confidence: Estimate["confidence"] =
    basis === "area" && pool.length >= 15
      ? "high"
      : basis === "area" && pool.length >= 8
        ? "medium"
        : "low";

  return {
    sampleSize: pool.length,
    basis,
    usedSize,
    low: roundRent(low * factor),
    mid: roundRent(mid * factor),
    high: roundRent(high * factor),
    medianPerSqm: medianPerSqm ? Math.round(medianPerSqm / 1000) * 1000 : null,
    confidence,
    comps: compsRanked,
  };
}

export type YieldResult = {
  grossYieldPct: number;
  /** Assumes one empty month per year. */
  netOfVacancyPct: number;
  paybackYears: number;
};

export function rentalYield(monthlyRent: number, propertyValueVnd: number): YieldResult | null {
  if (!(monthlyRent > 0) || !(propertyValueVnd > 0)) return null;
  const gross = (monthlyRent * 12) / propertyValueVnd;
  const net = (monthlyRent * 11) / propertyValueVnd;
  return { grossYieldPct: gross * 100, netOfVacancyPct: net * 100, paybackYears: 1 / gross };
}

/** Per-area stats by bedroom count, for the programmatic price pages. */
export function areaBedroomStats(all: Comp[], areaId: string) {
  const rows: { bedrooms: number; n: number; low: number; mid: number; high: number }[] = [];
  for (const b of [0, 1, 2, 3]) {
    const prices = all
      .filter((c) => c.areaId === areaId && c.bedrooms === b)
      .map((c) => c.priceVnd)
      .sort((x, y) => x - y);
    if (prices.length < 3) continue;
    rows.push({
      bedrooms: b,
      n: prices.length,
      low: roundRent(percentile(prices, 0.25)),
      mid: roundRent(percentile(prices, 0.5)),
      high: roundRent(percentile(prices, 0.75)),
    });
  }
  return rows;
}

export function areaOptions(areas: Area[], comps: Comp[]) {
  return areas
    .map((a) => ({ id: a.id, name: a.name, n: comps.filter((c) => c.areaId === a.id).length }))
    .filter((a) => a.n >= 3)
    .sort((a, b) => b.n - a.n);
}

export function formatVndShort(v: number, locale: "vi" | "en"): string {
  const m = v / 1_000_000;
  const s = m % 1 === 0 ? String(m) : m.toFixed(1).replace(/\.0$/, "");
  return locale === "vi" ? `${s.replace(".", ",")} triệu ₫` : `${s}M ₫`;
}
