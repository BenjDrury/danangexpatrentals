import { areaVi } from "@/lib/area-vi";
import { areaDisplayName, areaPath } from "@/lib/area-utils";
import { getApartments, getAreas } from "@/lib/data";
import { areaBedroomStats, formatVndShort, toComps } from "@/lib/landlord/rent-estimate";

/** Fewer listings than this and a median says more about chance than the market. */
const MIN_SAMPLE = 5;

export type AreaRentRow = {
  name: string;
  nameVi: string;
  path: string;
  /** Median monthly asking rent for studio, 1 and 2 bedrooms; null when the sample is too small. */
  cells: ({ price: string; n: number } | null)[];
};

export type AreaRents = { rows: AreaRentRow[]; total: number; date: Date };

/** Median asking rents from the listings live on the site right now. */
export async function getAreaRents(): Promise<AreaRents> {
  const [areas, apartments] = await Promise.all([getAreas(), getApartments()]);
  const comps = toComps(apartments);
  let total = 0;
  const rows = areas
    .map((area) => {
      const stats = areaBedroomStats(comps, area.id);
      const cells = [0, 1, 2].map((beds) => {
        const s = stats.find((r) => r.bedrooms === beds);
        if (!s || s.n < MIN_SAMPLE) return null;
        total += s.n;
        return { price: formatVndShort(s.mid, "en"), n: s.n };
      });
      return { name: areaDisplayName(area), nameVi: areaVi(area).name ?? areaDisplayName(area), path: areaPath(area), cells };
    })
    .filter((r) => r.cells.some(Boolean));
  return { rows, total, date: new Date() };
}

export const rentDate = (d: Date, locale: "en-GB" | "vi-VN" = "en-GB") =>
  d.toLocaleDateString(locale, { day: "numeric", month: locale === "en-GB" ? "long" : "numeric", year: "numeric" });
