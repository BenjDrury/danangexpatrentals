import type { Apartment } from "types";
import { browseLink, searchPlace, type BrowseQuery } from "@/lib/apartment-search-params";
import { areaDisplayName } from "@/lib/area-utils";
import { areaVi } from "@/lib/area-vi";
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

const BUILDERS: Record<string, (homes: Apartment[], areas: Areas) => GuideFacts | undefined> = {
  "studio-apartments": studios,
  "one-to-three-month-rentals": shortStays,
  "serviced-apartment-or-standard-rental": included,
};

/** Undefined for guides without live figures, or when too few homes are online to say anything useful. */
export async function getGuideFacts(slug: string): Promise<GuideFacts | undefined> {
  const build = BUILDERS[slug];
  if (!build) return undefined;
  const [homes, areas] = await Promise.all([getApartments(), getAreas()]);
  return build(homes.filter(inDaNang), areas);
}
