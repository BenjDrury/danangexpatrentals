import type { Apartment } from "types";
import { AMENITIES, AREA_TYPE_QUERIES, MIN_LANDING_HOMES, SHORT_TERM_MONTHS, describeBrowse, searchPlace, type BrowseQuery } from "@/lib/apartment-search-params";
import { percentile } from "@/lib/landlord/rent-estimate";

/** Fewer homes than this and a typical rent says more about chance than the market. */
export const MIN_HOMES = MIN_LANDING_HOMES;

const SIZES = [
  { unitType: "studio", en: "Studio", vi: "Studio", a: "a studio", is: (b: number) => b === 0 },
  { unitType: "1br", en: "1 bedroom", vi: "1 phòng ngủ", a: "a 1-bedroom", is: (b: number) => b === 1 },
  { unitType: "2br", en: "2 bedrooms", vi: "2 phòng ngủ", a: "a 2-bedroom", is: (b: number) => b === 2 },
  { unitType: "3br", en: "3+ bedrooms", vi: "Từ 3 phòng ngủ", a: "3 or more bedrooms", is: (b: number) => b >= 3 },
] as const;

export type RentRow = { unitType: string; en: string; vi: string; a: string; homes: number; low: number; mid: number; high: number };
export type HomeFacts = {
  total: number;
  rows: RentRow[];
  beach: number;
  pets: number;
  furnished: number;
  /** Homes whose post accepts one month. */
  monthly: number;
  /** ISO time the figures were read. */
  date: string;
};

type Home = Pick<Apartment, "bedrooms" | "price_usd" | "features" | "min_lease_months">;

/** The searches with figures of their own: area, bedrooms, house or villa, short-term. */
export type FactsQuery = Pick<Partial<BrowseQuery>, "areaId" | "unitType" | "propertyType" | "maxLeaseMonths">;

/** Same rules as the search in the database. */
export function homesFor<H extends Pick<Apartment, "area_id" | "bedrooms" | "property_type" | "min_lease_months">>(homes: H[], q: FactsQuery): H[] {
  const size = SIZES.find((s) => s.unitType === q.unitType);
  return homes.filter(
    (h) =>
      (!q.areaId || h.area_id === q.areaId) &&
      (!size || size.is(h.bedrooms)) &&
      (!q.propertyType || h.property_type === q.propertyType) &&
      (q.maxLeaseMonths == null || (h.min_lease_months != null && h.min_lease_months <= q.maxLeaseMonths))
  );
}

/** Houses, villas and short-term homes in one area: only those with enough homes for a page. */
export function areaTypeSearches(homes: Parameters<typeof homesFor>[0], areaId: string): (FactsQuery & { homes: number })[] {
  return AREA_TYPE_QUERIES.map((q) => ({ areaId, ...q, homes: homesFor(homes, { areaId, ...q }).length })).filter((q) => q.homes >= MIN_HOMES);
}

const BEACH = AMENITIES.find((a) => a.key === "beach")!.label.toLowerCase();
const PETS = AMENITIES.find((a) => a.key === "pets")!.label.toLowerCase();

/** What the homes on the site right now cost. `rows` holds only sizes with enough priced homes. */
export function homeFacts(homes: Home[]): HomeFacts {
  const count = (label: string) => homes.filter((h) => h.features.some((f) => f.toLowerCase() === label)).length;
  const round = (n: number) => Math.round(n / 10) * 10;
  const rows = SIZES.flatMap(({ is, ...size }) => {
    const prices = homes
      .filter((h) => is(h.bedrooms) && h.price_usd != null && h.price_usd > 0)
      .map((h) => h.price_usd as number)
      .sort((a, b) => a - b);
    if (prices.length < MIN_HOMES) return [];
    return [{ ...size, homes: prices.length, low: round(percentile(prices, 0.25)), mid: round(percentile(prices, 0.5)), high: round(percentile(prices, 0.75)) }];
  });
  return { total: homes.length, rows, beach: count(BEACH), pets: count(PETS), furnished: count("furnished"), monthly: homes.filter((h) => h.min_lease_months != null && h.min_lease_months <= 1).length, date: new Date().toISOString() };
}

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const joinEn = (p: string[]) => (p.length < 2 ? p.join("") : `${p.slice(0, -1).join(", ")} and ${p[p.length - 1]}`);
const joinVi = (p: string[]) => (p.length < 2 ? p.join("") : `${p.slice(0, -1).join(", ")} và ${p[p.length - 1]}`);

export function factsDate(iso: string, lang: "en" | "vi"): string {
  return new Date(iso).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: lang === "vi" ? "numeric" : "long",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

export type Text = { en: string; vi: string };
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function typicalRents(f: HomeFacts): Text {
  return {
    en: joinEn(f.rows.map((r) => `${usd(r.mid)} for ${r.a}`)),
    vi: joinVi(f.rows.map((r) => `${usd(r.mid)} cho ${lowerFirst(r.vi)}`)),
  };
}

/** Short sentences for people and AI assistants to quote: place, number of homes and date, then rent. */
export function factsSentence(f: HomeFacts, q: FactsQuery): Text[] {
  const what = describeBrowse(q);
  const named = Boolean(q.unitType || q.propertyType || q.maxLeaseMonths);
  const place = searchPlace(q.areaId);
  const nEn = f.total.toLocaleString("en-US");
  const nVi = f.total.toLocaleString("vi-VN");
  const are = f.total === 1 ? "There is 1" : `There are ${nEn}`;
  const homes = f.total === 1 ? "home" : "homes";
  const en = [
    named
      ? `There are ${nEn} ${lowerFirst(what.en)} on this site as of ${factsDate(f.date, "en")}.`
      : `${are} ${homes} for rent in ${place.en} on this site as of ${factsDate(f.date, "en")}.`,
  ];
  const vi = [
    `Tính đến ngày ${factsDate(f.date, "vi")}, trang này có ${nVi} ${named ? lowerFirst(what.vi) : `căn nhà cho thuê tại ${place.vi}`}.`,
  ];
  const one = q.unitType ? f.rows.find((r) => r.unitType === q.unitType) : undefined;
  if (one) {
    en.push(`The typical asking rent is ${usd(one.mid)} a month, and half of them ask between ${usd(one.low)} and ${usd(one.high)}.`);
    vi.push(`Giá chào thuê phổ biến là ${usd(one.mid)}/tháng, một nửa số căn từ ${usd(one.low)} đến ${usd(one.high)}.`);
  } else if (!q.unitType && f.rows.length) {
    const rents = typicalRents(f);
    en.push(`The typical asking rent a month is ${rents.en}.`);
    vi.push(`Giá chào thuê phổ biến mỗi tháng là ${rents.vi}.`);
  }
  const extras = [
    { n: f.furnished, en: "furnished", vi: "có nội thất" },
    { n: f.beach, en: "near the beach", vi: "gần biển" },
    { n: f.pets, en: "pet-friendly", vi: "cho nuôi thú cưng" },
  ].filter((x) => x.n > 1);
  if (extras.length && f.total >= MIN_HOMES) {
    en.push(`Of these, ${joinEn(extras.map((x) => `${x.n.toLocaleString("en-US")} are listed as ${x.en}`))}.`);
    vi.push(`Trong đó ${joinVi(extras.map((x) => `${x.n.toLocaleString("vi-VN")} căn ${x.vi}`))}.`);
  }
  if (q.maxLeaseMonths === SHORT_TERM_MONTHS) {
    en.push("Each of these posts states a minimum lease of three months or less.");
    vi.push("Tin đăng của các căn này đều ghi thời hạn thuê tối thiểu từ ba tháng trở xuống.");
    if (f.monthly > 1) {
      en.push(`Monthly rentals are rarer: ${f.monthly} of them accept one month.`);
      vi.push(`Căn cho thuê theo tháng ít hơn: ${f.monthly} căn nhận thuê một tháng.`);
    }
    en.push("Many other posts don’t state a minimum, so ask about those homes too.");
    vi.push("Nhiều tin khác không ghi thời hạn tối thiểu, nên bạn cũng nên hỏi thêm các căn đó.");
  }
  return en.map((text, i) => ({ en: text, vi: vi[i] }));
}

/** Search-result description for an area page. */
export function factsSummary(f: HomeFacts, areaId: string): Text {
  const place = searchPlace(areaId);
  const rents = typicalRents({ ...f, rows: f.rows.slice(0, 3) });
  return {
    en: `${f.total ? `${f.total.toLocaleString("en-US")} ${f.total === 1 ? "home" : "homes"} for rent in ${place.en}. ` : `Homes for rent in ${place.en}. `}${rents.en ? `Typical monthly rent: ${rents.en}. ` : ""}Photos, map and area guide.`,
    vi: `${f.total ? `${f.total.toLocaleString("vi-VN")} căn cho thuê tại ${place.vi}. ` : `Nhà cho thuê tại ${place.vi}. `}${rents.vi ? `Giá phổ biến mỗi tháng: ${rents.vi}. ` : ""}Có ảnh, bản đồ và cẩm nang khu vực.`,
  };
}
