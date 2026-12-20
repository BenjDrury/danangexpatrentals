/**
 * Does a renter's request fit a listing? Renters type budget, stay and move-in as free text
 * ("7-12 triệu", "6 months", "next month"), so this reads what it can and only calls a request a
 * poor fit when a stated value clearly misses the listing's own terms:
 *
 * - budget: the top of their budget is well under the rent
 * - stay: even their longest stay is shorter than the minimum lease
 * - move-in: they need to move in well before the home is free
 *
 * Anything it cannot read is left out, never counted against the request. Pure and dependency-free.
 */

export type FitListing = {
  price_usd?: number | null;
  price?: number | null;
  min_lease_months?: number | null;
  available_from?: string | null;
};

export type FitRequest = {
  budget: string | null;
  stay: string | null;
  moveDate: string | null;
};

export type FitReason =
  | { code: "budget"; budgetUsd: number; priceUsd: number }
  | { code: "stay"; stayMonths: number; minMonths: number }
  | { code: "move_in"; moveDate: string; availableFrom: string };

export type LeadFit = {
  /** fits: every value we could read fits. poor: at least one clearly misses. unclear: nothing readable. */
  level: "fits" | "poor" | "unclear";
  reasons: FitReason[];
};

/** Rent may be this much over the top of the budget before it counts as a miss. */
const BUDGET_TOLERANCE = 0.15;
/** Moving in this many days before the home is free still counts as fitting (it can be agreed). */
const MOVE_IN_GRACE_DAYS = 21;

function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d");
}

/** Monthly budget in USD as a range. Reads USD, VND, "7tr", "12 triệu", "10 million". */
export function parseBudgetUsd(
  text: string | null | undefined,
  usdVndRate: number,
): { min?: number; max?: number } {
  if (!text?.trim()) return {};
  const t = fold(text);
  const millions = /(tr\b|trieu|million|mil\b|\bm\b)/.test(t);
  const nums = [...t.matchAll(/\d+(?:[.,]\d+)*/g)]
    .map((m) => {
      const raw = m[0];
      // "7.5" or "7,5" with millions is a decimal; "15,000,000" or "15.000.000" is grouping.
      const decimal = millions && /^\d+[.,]\d{1,2}$/.test(raw);
      return Number(decimal ? raw.replace(",", ".") : raw.replace(/[.,]/g, ""));
    })
    .filter((n) => Number.isFinite(n) && n > 0);
  if (!nums.length) return {};

  const toUsd = (n: number) => {
    if (millions && n < 1000) return (n * 1_000_000) / usdVndRate;
    if (n >= 100_000) return n / usdVndRate;
    return n;
  };
  const values = nums.map(toUsd).filter((n) => n >= 50 && n <= 50_000);
  if (!values.length) return {};

  if (/(under|below|max|up to|less than|<|toi da|duoi)/.test(t)) return { max: Math.max(...values) };
  if (values.length === 1) {
    if (/(over|above|from|at least|min|>|\+|tren|tu)/.test(t)) return { min: values[0] };
    return { min: values[0], max: values[0] };
  }
  return { min: Math.min(...values), max: Math.max(...values) };
}

/** The longest stay they mention, in months. "3-6 months" → 6, "1 năm" → 12, "long term" → 12. */
export function parseStayMonths(text: string | null | undefined): number | null {
  if (!text?.trim()) return null;
  const t = fold(text);
  let best: number | null = null;
  const take = (n: number) => {
    if (Number.isFinite(n) && n > 0 && n <= 120) best = best == null ? n : Math.max(best, n);
  };
  for (const m of t.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:-|–|to|den)?\s*(\d+(?:[.,]\d+)?)?\s*(years?|yrs?|nam|months?|mos?|thang|weeks?|wks?|tuan)\b/g)) {
    const n = Number((m[2] ?? m[1]).replace(",", "."));
    const unit = m[3];
    if (/^(year|yr|nam)/.test(unit)) take(n * 12);
    else if (/^(week|wk|tuan)/.test(unit)) take(n / 4.345);
    else take(n);
  }
  if (best == null) {
    if (/(long[ -]?term|dai han|ongoing|indefinite)/.test(t)) return 12;
    if (/\b(a|one|mot) (year|nam)\b/.test(t)) return 12;
    if (/\b(a|one|mot) (month|thang)\b/.test(t)) return 1;
  }
  return best;
}

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

function isoDay(y: number, m: number, d: number): string | null {
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCMonth() !== m - 1) return null;
  return date.toISOString().slice(0, 10);
}

/** The earliest move-in date they mention, as YYYY-MM-DD. Null when it cannot be read. */
export function parseMoveDate(text: string | null | undefined, now = new Date()): string | null {
  if (!text?.trim()) return null;
  const t = fold(text);
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;
  const today = now.toISOString().slice(0, 10);

  if (/(asap|now|immediately|right away|this week|cang som|ngay|bay gio)/.test(t)) return today;
  if (/(next month|thang sau|thang toi)/.test(t)) {
    return month === 12 ? isoDay(year + 1, 1, 1) : isoDay(year, month + 1, 1);
  }

  const iso = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return isoDay(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  // Day first, as written in Vietnam and most of Europe: 15/1, 15/01/2027.
  const dmy = t.match(/\b(\d{1,2})[/.](\d{1,2})(?:[/.](\d{2,4}))?\b/);
  if (dmy) {
    const d = Number(dmy[1]);
    const m = Number(dmy[2]);
    let y = dmy[3] ? Number(dmy[3]) : year;
    if (y < 100) y += 2000;
    if (!dmy[3] && m < month) y += 1;
    return isoDay(y, m, d);
  }

  const named = t.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b(?:\s+(\d{4}))?/);
  const thang = t.match(/\bthang\s*(\d{1,2})\b(?:\D+(\d{4}))?/);
  const m = named ? MONTHS[named[1]] : thang ? Number(thang[1]) : null;
  if (m && m >= 1 && m <= 12) {
    const explicitYear = named?.[2] ?? thang?.[2];
    const y = explicitYear ? Number(explicitYear) : m < month ? year + 1 : year;
    const dayMatch = t.match(/\b(\d{1,2})(?:st|nd|rd|th)?\b/);
    const d = dayMatch && Number(dayMatch[1]) <= 31 && !thang ? Number(dayMatch[1]) : 1;
    return isoDay(y, m, d) ?? isoDay(y, m, 1);
  }
  return null;
}

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

export function assessLeadFit(
  request: FitRequest,
  listing: FitListing,
  opts: { usdVndRate: number; now?: Date },
): LeadFit {
  const reasons: FitReason[] = [];
  let checked = 0;

  const priceUsd = Number(listing.price_usd ?? listing.price);
  const budget = parseBudgetUsd(request.budget, opts.usdVndRate);
  if (budget.max != null && Number.isFinite(priceUsd) && priceUsd > 0) {
    checked++;
    if (priceUsd > budget.max * (1 + BUDGET_TOLERANCE)) {
      reasons.push({ code: "budget", budgetUsd: Math.round(budget.max), priceUsd: Math.round(priceUsd) });
    }
  }

  const stay = parseStayMonths(request.stay);
  const minLease = listing.min_lease_months;
  if (stay != null && minLease != null && minLease > 0) {
    checked++;
    if (stay < minLease) reasons.push({ code: "stay", stayMonths: Math.round(stay * 10) / 10, minMonths: minLease });
  }

  const move = parseMoveDate(request.moveDate, opts.now);
  const free = listing.available_from?.slice(0, 10) ?? null;
  if (move && free) {
    checked++;
    if (daysBetween(move, free) > MOVE_IN_GRACE_DAYS) {
      reasons.push({ code: "move_in", moveDate: move, availableFrom: free });
    }
  }

  if (reasons.length) return { level: "poor", reasons };
  return { level: checked ? "fits" : "unclear", reasons };
}

const LEVEL_RANK: Record<LeadFit["level"], number> = { fits: 0, unclear: 1, poor: 2 };

/** The listing that fits a request best (fits, then unclear, then fewest misses). */
export function bestFittingListing<T extends FitListing>(
  request: FitRequest,
  listings: T[],
  opts: { usdVndRate: number; now?: Date },
): { listing: T; fit: LeadFit } | null {
  let best: { listing: T; fit: LeadFit } | null = null;
  for (const listing of listings) {
    const fit = assessLeadFit(request, listing, opts);
    if (
      !best ||
      LEVEL_RANK[fit.level] < LEVEL_RANK[best.fit.level] ||
      (fit.level === best.fit.level && fit.reasons.length < best.fit.reasons.length)
    ) {
      best = { listing, fit };
    }
  }
  return best;
}
