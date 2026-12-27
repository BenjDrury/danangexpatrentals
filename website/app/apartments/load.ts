import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import type { Area } from "types";
import {
  BROWSE_PER_PAGE,
  browseCanonical,
  browseTitle,
  browseLink,
  browseQueryToParams,
  type BrowseQuery,
  describeBrowse,
  linkToBrowseQuery,
  paramsToBrowseQuery,
} from "@/lib/apartment-search-params";
import { MIN_HOMES, factsSentence, homeFacts } from "@/lib/home-facts";
import { getApartmentTypes, getApartments, getAreas, getLastListingUpdate, getPublicApartmentCounts, searchPublicApartments } from "@/lib/data";
import type { Lang } from "@/lib/i18n";
import { serverTr } from "@/lib/lang";
import { buildPageMetadata } from "@/lib/seo";

export type BrowseSearchParams = Promise<Record<string, string | string[] | undefined>>;

// The page reads its filters from the address, so it renders per request; the data behind it is cached for a minute.
const getBrowseData = unstable_cache(
  async () => {
    const [areas, counts, types, updated] = await Promise.all([
      getAreas(),
      getPublicApartmentCounts(),
      getApartmentTypes(),
      getLastListingUpdate(),
    ]);
    // The list goes to the browser. The map downloads the borders itself when it opens.
    return [areas.map(({ boundary_geojson: _borders, ...area }): Area => area), counts, types, updated] as const;
  },
  ["browse-data-2"],
  { revalidate: 60 },
);
const getHomes = unstable_cache(
  (params: string, offset: number) => {
    const { sort, ...filters } = paramsToBrowseQuery(new URLSearchParams(params));
    return searchPublicApartments(filters, sort, offset, BROWSE_PER_PAGE);
  },
  ["browse-homes"],
  { revalidate: 60 },
);

const getFacts = unstable_cache(
  async (areaId: string | undefined, unitType: string | undefined) => {
    const homes = await getApartments(areaId ? { area_id: areaId } : undefined);
    const bedrooms = unitType === "studio" ? 0 : parseInt(unitType ?? "", 10);
    return homeFacts(unitType ? homes.filter((h) => (bedrooms === 3 ? h.bedrooms >= 3 : h.bedrooms === bedrooms)) : homes);
  },
  ["browse-facts"],
  { revalidate: 600 },
);

/** Number of homes and typical rent, for searches by area and bedrooms only. */
export async function loadBrowseFacts(query: BrowseQuery) {
  const { areaId, unitType } = query;
  if (Object.keys(query).some((k) => !["sort", "areaId", "unitType"].includes(k))) return null;
  const facts = await getFacts(areaId, unitType);
  return facts.total >= MIN_HOMES ? factsSentence(facts, { areaId, unitType }) : null;
}

export async function loadBrowse(searchParams: BrowseSearchParams) {
  const [raw, [areas, counts, apartmentTypes, updated]] = await Promise.all([searchParams, getBrowseData()]);
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) if (v != null) params.set(k, String(Array.isArray(v) ? v[0] : v));
  const { query, page } = linkToBrowseQuery(params, areas);
  const offset = (page - 1) * BROWSE_PER_PAGE;
  const initial = await getHomes(browseQueryToParams(query).toString(), offset);
  return { areas, counts, apartmentTypes, updated, query, page, offset, initial };
}

export async function browseMetadata(searchParams: BrowseSearchParams, lang: Lang = "en"): Promise<Metadata> {
  const { query, page, areas, initial } = await loadBrowse(searchParams);
  const vi = lang === "vi";
  const more = lang !== "en" && lang !== "vi";
  const tr = serverTr(lang);
  const title = lang === "en" || lang === "vi" ? describeBrowse(query)[lang] : browseTitle(query, tr);
  const n = initial.total.toLocaleString(vi ? "vi-VN" : "en-US");
  const count = !initial.total ? "" : vi ? `${n} căn. ` : `${n} ${initial.total === 1 ? "home" : "homes"}. `;
  if (more) {
    return buildPageMetadata({
      lang,
      title: page > 1 ? `${title} (${page})` : title,
      description: `${title}. ${initial.total ? `${tr(`${n} homes`)}. ` : ""}${tr("Photos, asking rent, deposit and minimum lease from local agents and owners, in one list with filters.")}`,
      path: browseCanonical(query, page, areas, initial.total),
      noIndexFollow: initial.apartments.length === 0,
    });
  }
  return buildPageMetadata({
    lang,
    title: page > 1 ? `${title}, ${vi ? "trang" : "page"} ${page}` : title,
    description: vi
      ? `${title}. ${count}Ảnh, giá chào thuê, tiền cọc và thời gian thuê tối thiểu từ môi giới và chủ nhà, trong một danh sách có bộ lọc.`
      : `${title}. ${count}Photos, asking rent, deposit and minimum lease from local agents and owners, in one list with filters.`,
    path: browseCanonical(query, page, areas, initial.total),
    markdownPath: browseLink(query, areas, page).replace("/apartments", "/apartments.md"),
    noIndexFollow: initial.apartments.length === 0,
  });
}
