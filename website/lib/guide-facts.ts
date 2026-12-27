import type { Apartment } from "types";
import { browseLink, searchPlace, type BrowseQuery } from "@/lib/apartment-search-params";
import { areaDisplayName, areaPath } from "@/lib/area-utils";
import { areaVi } from "@/lib/area-vi";
import { beachWalkMinutes } from "@/lib/beach";
import { getApartments, getAreas } from "@/lib/data";
import { factsDate, factsSentence, homeFacts, type RentRow, type Text } from "@/lib/home-facts";

/** Live figures shown under a guide's short answer, on the page and in its Markdown twin. */
export type GuideFacts = {
  text: Text[];
  title: Text;
  /** First column is the row label. */
  head: Text[];
  rows: { label: Text; href?: string; cells: Text[] }[];
  note: Text;
};

const same = (s: string): Text => ({ en: s, vi: s });
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const rentCells = (r: RentRow): Text[] => [
  same(String(r.homes)),
  same(usd(r.mid)),
  { en: `${usd(r.low)}–${usd(r.high)}`, vi: `${usd(r.low)}–${usd(r.high)}` },
];
const RENT_HEAD: Text[] = [
  { en: "Homes", vi: "Số căn" },
  { en: "Typical rent", vi: "Giá phổ biến" },
  { en: "Half ask between", vi: "Một nửa trong khoảng" },
];
const rentNote = (date: string): Text => ({
  en: `Monthly asking rents in US dollars, from homes with a price on Da Nang Expat Rentals on ${factsDate(date, "en")}. “Typical” is the median. Advertised prices, not signed rents. Areas or sizes with fewer than five homes are left out.`,
  vi: `Giá rao mỗi tháng (USD), từ các căn có giá trên Da Nang Expat Rentals ngày ${factsDate(date, "vi")}. “Phổ biến” là giá trung vị. Đây là giá rao, không phải giá đã ký. Khu hoặc cỡ căn có dưới 5 căn không được liệt kê.`,
});

/** Da Nang only: the guides are about the city, and Hoi An rents differ. */
const inDaNang = (h: Apartment) => h.area_id.startsWith("DN-");
const has = (h: Apartment, feature: string) => h.features.some((f) => f.toLowerCase() === feature);

type Areas = Awaited<ReturnType<typeof getAreas>>;

function studios(homes: Apartment[], areas: Areas): GuideFacts | undefined {
  const all = homes.filter((h) => h.bedrooms === 0);
  const facts = homeFacts(all);
  if (!facts.rows.length) return undefined;
  const rows = areas
    .flatMap((area) => {
      const row = homeFacts(all.filter((h) => h.area_id === area.id)).rows[0];
      return row ? [{ area, row }] : [];
    })
    .sort((a, b) => b.row.homes - a.row.homes);
  const text = factsSentence(facts, { unitType: "studio" });
  if (rows.length >= 2) {
    const [a, b] = rows;
    const en = (r: typeof a) => `${searchPlace(r.area.id).en.replace(", Da Nang", "")} (${r.row.homes})`;
    const vi = (r: typeof a) => `${searchPlace(r.area.id).vi.replace(", Đà Nẵng", "")} (${r.row.homes})`;
    text.push({ en: `${en(a)} and ${en(b)} have the most.`, vi: `Nhiều nhất là ${vi(a)} và ${vi(b)}.` });
  }
  return {
    text,
    title: { en: "Studio rents by area today", vi: "Giá thuê studio theo khu vực hôm nay" },
    head: [{ en: "Area", vi: "Khu vực" }, ...RENT_HEAD],
    rows: rows.map(({ area, row }) => ({
      label: { en: areaDisplayName(area), vi: areaVi(area).name ?? areaDisplayName(area) },
      href: browseLink({ areaId: area.id, unitType: "studio" }, areas),
      cells: rentCells(row),
    })),
    note: rentNote(facts.date),
  };
}

function shortStays(homes: Apartment[], areas: Areas): GuideFacts | undefined {
  const stated = homes.filter((h) => h.min_lease_months != null);
  const short = stated.filter((h) => h.min_lease_months! <= 3);
  const facts = homeFacts(short);
  if (!facts.rows.length) return undefined;
  const month = short.filter((h) => h.min_lease_months! <= 1).length;
  const unstated = homes.length - stated.length;
  const [dEn, dVi] = [factsDate(facts.date, "en"), factsDate(facts.date, "vi")];
  return {
    text: [
      {
        en: `On ${dEn}, ${short.length} homes in Da Nang on this site stated a minimum lease of three months or less. Of these, ${facts.furnished} are listed as furnished and ${month} accept one month.`,
        vi: `Ngày ${dVi}, trang này có ${short.length} căn ở Đà Nẵng ghi thời hạn thuê tối thiểu từ ba tháng trở xuống. Trong đó ${facts.furnished} căn ghi có nội thất và ${month} căn nhận thuê một tháng.`,
      },
      {
        en: `Another ${unstated.toLocaleString("en-US")} homes don’t state a minimum, so it’s worth asking about those too.`,
        vi: `${unstated.toLocaleString("vi-VN")} căn khác không ghi thời hạn tối thiểu, nên bạn cũng nên hỏi thêm các căn này.`,
      },
    ],
    title: { en: "What homes that accept three months ask today", vi: "Giá hôm nay của các căn nhận thuê ba tháng" },
    head: [{ en: "Size", vi: "Cỡ căn" }, ...RENT_HEAD],
    rows: facts.rows.map((r) => ({
      label: { en: r.en, vi: r.vi },
      href: browseLink({ unitType: r.unitType, maxLeaseMonths: 3 } as Partial<BrowseQuery>, areas),
      cells: rentCells(r),
    })),
    note: rentNote(facts.date),
  };
}

/** Houses and villas by bedrooms. The site-wide sizes stop at "3+", which says little about a house. */
function houses(homes: Apartment[], areas: Areas): GuideFacts | undefined {
  const TYPES = [
    { type: "house", en: "House", vi: "Nhà nguyên căn" },
    { type: "villa", en: "Villa", vi: "Biệt thự" },
  ] as const;
  const SIZES = [
    { en: "2 bedrooms", vi: "2 phòng ngủ", is: (b: number) => b === 2 },
    { en: "3 bedrooms", vi: "3 phòng ngủ", is: (b: number) => b === 3 },
    { en: "4 bedrooms", vi: "4 phòng ngủ", is: (b: number) => b === 4 },
    { en: "5+ bedrooms", vi: "từ 5 phòng ngủ", is: (b: number) => b >= 5 },
  ];
  const of = (type: string) => homes.filter((h) => h.property_type === type);
  const rows = TYPES.flatMap(({ type, en, vi }) =>
    SIZES.flatMap((size) => {
      // Bedrooms are set to 3 so all of these land in one row of homeFacts, which does the counting and rounding.
      const row = homeFacts(of(type).filter((h) => size.is(h.bedrooms)).map((h) => ({ ...h, bedrooms: 3 }))).rows[0];
      return row ? [{ label: { en: `${en}, ${size.en}`, vi: `${vi}, ${size.vi}` }, href: browseLink({ propertyType: type }, areas), cells: rentCells(row), row, type, size }] : [];
    })
  );
  const three = TYPES.map(({ type }) => rows.find((r) => r.type === type && r.size === SIZES[1])?.row);
  if (!three[0] || !three[1]) return undefined;
  const all = [...of("house"), ...of("villa")];
  const date = new Date().toISOString();
  const [dEn, dVi] = [factsDate(date, "en"), factsDate(date, "vi")];
  const top = areas
    .map((a) => ({ place: searchPlace(a.id), n: all.filter((h) => h.area_id === a.id).length }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 3);
  const furnished = all.filter((h) => has(h, "furnished")).length;
  const pool = of("villa").filter((h) => has(h, "pool")).length;
  return {
    text: [
      {
        en: `On ${dEn}, there were ${of("house").length} houses and ${of("villa").length} villas for rent in Da Nang on this site. The typical asking rent for three bedrooms was ${usd(three[0].mid)} a month for a house and ${usd(three[1].mid)} for a villa.`,
        vi: `Ngày ${dVi}, trang này có ${of("house").length} nhà nguyên căn và ${of("villa").length} biệt thự cho thuê ở Đà Nẵng. Giá rao phổ biến cho ba phòng ngủ là ${usd(three[0].mid)}/tháng với nhà nguyên căn và ${usd(three[1].mid)}/tháng với biệt thự.`,
      },
      {
        en: `${furnished} of these homes are listed as furnished, and ${pool} of the villas list a pool. The most are in ${top.map((t) => `${t.place.en.replace(", Da Nang", "")} (${t.n})`).join(", ")}.`,
        vi: `${furnished} căn ghi có nội thất, và ${pool} biệt thự ghi có hồ bơi. Nhiều nhất là ở ${top.map((t) => `${t.place.vi.replace(", Đà Nẵng", "")} (${t.n})`).join(", ")}.`,
      },
    ],
    title: { en: "House and villa rents today", vi: "Giá thuê nhà nguyên căn và biệt thự hôm nay" },
    head: [{ en: "Home", vi: "Loại nhà" }, ...RENT_HEAD],
    rows: rows.map(({ label, href, cells }) => ({ label, href, cells })),
    note: rentNote(date),
  };
}

/** How many homes state each minimum lease. No rents: the groups differ too much in size and type to compare. */
function leaseLengths(homes: Apartment[], areas: Areas): GuideFacts | undefined {
  const stated = homes.filter((h) => h.min_lease_months != null);
  if (stated.length < MIN_PLACED) return undefined;
  const GROUPS: { label: Text; is: (m: number) => boolean; max?: number }[] = [
    { label: { en: "One month", vi: "Một tháng" }, is: (m) => m <= 1, max: 1 },
    { label: { en: "Two or three months", vi: "Hai hoặc ba tháng" }, is: (m) => m > 1 && m <= 3, max: 3 },
    { label: { en: "Four to six months", vi: "Bốn đến sáu tháng" }, is: (m) => m > 3 && m <= 6, max: 6 },
    { label: { en: "More than six months", vi: "Hơn sáu tháng" }, is: (m) => m > 6 },
  ];
  const isHouse = (h: Apartment) => h.property_type === "house" || h.property_type === "villa";
  const cells = (g: Apartment[]) => [same(String(g.filter((h) => !isHouse(h)).length)), same(String(g.filter(isHouse).length))];
  const short = stated.filter((h) => h.min_lease_months! <= 3);
  const unstated = homes.filter((h) => h.min_lease_months == null);
  const date = new Date().toISOString();
  const [dEn, dVi] = [factsDate(date, "en"), factsDate(date, "vi")];
  const month = short.filter((h) => h.min_lease_months! <= 1).length;
  return {
    text: [
      {
        en: `On ${dEn}, ${stated.length} homes in Da Nang on this site stated a minimum lease. For ${short.length} of them it was three months or less, and ${month} accepted one month.`,
        vi: `Ngày ${dVi}, trang này có ${stated.length} căn ở Đà Nẵng ghi thời hạn thuê tối thiểu. Trong đó ${short.length} căn ghi từ ba tháng trở xuống và ${month} căn nhận thuê một tháng.`,
      },
      {
        en: `The other ${unstated.length.toLocaleString("en-US")} posts don’t state one, so ask before you rule a home out.`,
        vi: `${unstated.length.toLocaleString("vi-VN")} tin còn lại không ghi, nên hãy hỏi trước khi bỏ qua một căn.`,
      },
    ],
    title: { en: "Minimum lease stated in posts today", vi: "Thời hạn tối thiểu ghi trong tin đăng hôm nay" },
    head: [
      { en: "Minimum lease", vi: "Thời hạn tối thiểu" },
      { en: "Apartments", vi: "Căn hộ" },
      { en: "Houses and villas", vi: "Nhà và biệt thự" },
    ],
    rows: [
      ...GROUPS.map(({ label, is, max }) => ({
        label,
        href: max ? browseLink({ maxLeaseMonths: max }, areas) : undefined,
        cells: cells(stated.filter((h) => is(h.min_lease_months!))),
      })),
      { label: { en: "Not stated", vi: "Không ghi" }, cells: cells(unstated) },
    ],
    note: {
      en: `Homes in Da Nang live on Da Nang Expat Rentals on ${dEn}. Counted from what each post states. An owner may still agree to another length.`,
      vi: `Các căn ở Đà Nẵng đang đăng trên Da Nang Expat Rentals ngày ${dVi}. Đếm theo nội dung tin. Chủ nhà vẫn có thể đồng ý thời hạn khác.`,
    },
  };
}

const INCLUDED: { label: Text; is: (h: Apartment) => boolean }[] = [
  { label: { en: "Furnished", vi: "Có nội thất" }, is: (h) => has(h, "furnished") },
  { label: { en: "Washing machine", vi: "Máy giặt" }, is: (h) => has(h, "washing machine") },
  { label: { en: "Lift", vi: "Thang máy" }, is: (h) => has(h, "elevator") },
  { label: { en: "Pool", vi: "Hồ bơi" }, is: (h) => has(h, "pool") },
  { label: { en: "Gym", vi: "Phòng gym" }, is: (h) => has(h, "gym") },
  {
    label: { en: "Some or all bills in the rent", vi: "Giá thuê gồm một phần hoặc toàn bộ hóa đơn" },
    is: (h) => h.utilities_included === "partial" || h.utilities_included === "included",
  },
];

function included(homes: Apartment[]): GuideFacts | undefined {
  const small = homes.filter((h) => h.bedrooms <= 1 && h.property_type !== "house" && h.property_type !== "villa");
  const groups = [small.filter((h) => h.bedrooms === 0), small.filter((h) => h.bedrooms === 1)];
  if (groups.some((g) => g.length < 20)) return undefined;
  const date = new Date().toISOString();
  const bills = small.filter(INCLUDED[INCLUDED.length - 1].is).length;
  const furnished = small.filter(INCLUDED[0].is).length;
  const n = small.length.toLocaleString("en-US");
  const rents = homeFacts(small).rows;
  return {
    text: [
      {
        en: `On ${factsDate(date, "en")}, ${furnished} of the ${n} studios and one-bedroom apartments in Da Nang on this site were listed as furnished, and ${bills} said that some or all bills are in the rent. Compare the monthly total, not the rent alone.`,
        vi: `Ngày ${factsDate(date, "vi")}, trong ${small.length.toLocaleString("vi-VN")} studio và căn 1 phòng ngủ ở Đà Nẵng trên trang này, ${furnished} căn ghi có nội thất và ${bills} căn ghi giá thuê gồm một phần hoặc toàn bộ hóa đơn. Hãy so tổng chi phí mỗi tháng, đừng chỉ so tiền thuê.`,
      },
    ],
    title: { en: "What listings say is included today", vi: "Tin đăng hôm nay ghi những gì" },
    head: [
      { en: "Listed as", vi: "Tin ghi có" },
      { en: `Studios (${groups[0].length})`, vi: `Studio (${groups[0].length})` },
      { en: `1 bedroom (${groups[1].length})`, vi: `1 phòng ngủ (${groups[1].length})` },
    ],
    rows: [
      ...INCLUDED.map(({ label, is }) => ({
        label,
        cells: groups.map((g) => {
          const k = g.filter(is).length;
          return same(`${k} (${Math.round((k / g.length) * 100)}%)`);
        }),
      })),
      ...(rents.length === 2
        ? [{ label: { en: "Typical rent a month", vi: "Giá thuê phổ biến mỗi tháng" }, cells: rents.map((r) => same(usd(r.mid))) }]
        : []),
    ],
    note: {
      en: `Studios and one-bedroom apartments live on Da Nang Expat Rentals on ${factsDate(date, "en")}. Counted from what each post mentions, so a home can have something its post leaves out. Rents are median asking rents in US dollars.`,
      vi: `Studio và căn 1 phòng ngủ đang đăng trên Da Nang Expat Rentals ngày ${factsDate(date, "vi")}. Đếm theo nội dung tin, nên căn nhà có thể có thứ mà tin không ghi. Giá thuê là giá rao trung vị (USD).`,
    },
  };
}

/** Below this, a share of homes near the beach says more about chance than the area. */
const MIN_PLACED = 20;

/** Homes about ten minutes or less from the beach on foot, among those whose street we know. */
function beachShare(homes: Apartment[]): { near: number; placed: number } {
  const placed = homes.filter((h) => h.lat != null && h.lng != null && (h.location_precision === "street" || h.location_precision === "building"));
  return { near: placed.filter((h) => (beachWalkMinutes(h) ?? Infinity) <= 10).length, placed: placed.length };
}
const pct = (b: { near: number; placed: number }) => `${Math.round((b.near / b.placed) * 100)}%`;

function areasCompared(homes: Apartment[], areas: Areas): GuideFacts | undefined {
  const rows = areas
    .map((area) => {
      const own = homes.filter((h) => h.area_id === area.id);
      const beach = beachShare(own);
      return { area, homes: own.length, rents: homeFacts(own).rows, beach: beach.placed >= MIN_PLACED ? beach : undefined };
    })
    .filter((r) => r.rents.length)
    .sort((a, b) => b.homes - a.homes);
  if (!rows.length) return undefined;
  const date = new Date().toISOString();
  const text: Text[] = [];
  const main = ["DN-A", "DN-B", "DN-C"].flatMap((id) => {
    const row = rows.find((r) => r.area.id === id);
    const rent = row?.rents.find((r) => r.unitType === "1br");
    if (!row || !rent) return [];
    const place = searchPlace(id);
    return [{ en: place.en.replace(", Da Nang", "").replace(" & ", " and "), vi: place.vi.replace(", Đà Nẵng", "").replace(" & ", " và "), rent, beach: row.beach }];
  });
  if (main.length === 3) {
    const [a, b, c] = main;
    text.push({
      en: `On ${factsDate(date, "en")}, the typical asking rent for a one-bedroom was ${usd(a.rent.mid)} a month in ${a.en} (${a.rent.homes} homes), ${usd(b.rent.mid)} in ${b.en} (${b.rent.homes}) and ${usd(c.rent.mid)} in ${c.en} (${c.rent.homes}).`,
      vi: `Ngày ${factsDate(date, "vi")}, giá rao phổ biến của căn 1 phòng ngủ là ${usd(a.rent.mid)}/tháng ở ${a.vi} (${a.rent.homes} căn), ${usd(b.rent.mid)} ở ${b.vi} (${b.rent.homes} căn) và ${usd(c.rent.mid)} ở ${c.vi} (${c.rent.homes} căn).`,
    });
    if (a.beach && b.beach && c.beach) {
      text.push({
        en: `About ${pct(a.beach)} of homes in ${a.en}, ${pct(b.beach)} in ${b.en} and ${pct(c.beach)} in ${c.en} are within about a ten-minute walk of the beach.`,
        vi: `Khoảng ${pct(a.beach)} số căn ở ${a.vi}, ${pct(b.beach)} ở ${b.vi} và ${pct(c.beach)} ở ${c.vi} cách biển khoảng mười phút đi bộ trở lại.`,
      });
    }
  }
  const rent = (r: (typeof rows)[number], unitType: string): Text => {
    const row = r.rents.find((x) => x.unitType === unitType);
    return same(row ? `${usd(row.mid)} (${row.homes})` : "—");
  };
  return {
    text,
    title: { en: "Rent and beach by area today", vi: "Giá thuê và khoảng cách ra biển theo khu hôm nay" },
    head: [
      { en: "Area", vi: "Khu vực" },
      { en: "Studio", vi: "Studio" },
      { en: "1 bedroom", vi: "1 phòng ngủ" },
      { en: "2 bedrooms", vi: "2 phòng ngủ" },
      { en: "10-minute walk to the beach", vi: "Đi bộ 10 phút ra biển" },
    ],
    rows: rows.map((r) => ({
      label: { en: areaDisplayName(r.area), vi: areaVi(r.area).name ?? areaDisplayName(r.area) },
      href: areaPath(r.area),
      cells: [rent(r, "studio"), rent(r, "1br"), rent(r, "2br"), r.beach ? { en: `${pct(r.beach)} of homes`, vi: `${pct(r.beach)} số căn` } : same("—")],
    })),
    note: {
      en: `Median monthly asking rent in US dollars, from homes on Da Nang Expat Rentals on ${factsDate(date, "en")}; the number of homes is in brackets. Advertised prices, not signed rents. The beach column counts homes whose street we know (at least ${MIN_PLACED} per area) and estimates the walk. “—” means too few homes to say. Shoreline: © OpenStreetMap contributors.`,
      vi: `Giá rao trung vị mỗi tháng (USD), từ các căn đang đăng trên Da Nang Expat Rentals ngày ${factsDate(date, "vi")}; số căn trong ngoặc. Đây là giá rao, không phải giá đã ký. Cột biển tính trên các căn đã biết tên đường (ít nhất ${MIN_PLACED} căn mỗi khu) và ước tính thời gian đi bộ. “—” nghĩa là có quá ít căn để kết luận. Đường bờ biển: © những người đóng góp OpenStreetMap.`,
    },
  };
}

const BUILDERS: Record<string, (homes: Apartment[], areas: Areas) => GuideFacts | undefined> = {
  neighbourhoods: areasCompared,
  "studio-apartments": studios,
  "one-to-three-month-rentals": shortStays,
  "serviced-apartment-or-standard-rental": included,
  "rent-a-house": houses,
  "short-term-or-long-term-rental": leaseLengths,
};

/** Undefined for guides without live figures, or when too few homes are online to say anything useful. */
export async function getGuideFacts(slug: string): Promise<GuideFacts | undefined> {
  const build = BUILDERS[slug];
  if (!build) return undefined;
  const [homes, areas] = await Promise.all([getApartments(), getAreas()]);
  return build(homes.filter(inDaNang), areas);
}
