import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import type { Area } from "types";
import {
  BROWSE_PER_PAGE,
  SHORT_TERM_MONTHS,
  browseCanonical,
  browseTitle,
  browseLink,
  browseQueryToParams,
  type BrowseQuery,
  describeBrowse,
  linkToBrowseQuery,
  paramsToBrowseQuery,
} from "@/lib/apartment-search-params";
import { MIN_HOMES, areaTypeSearches, factsSentence, homeFacts, homesFor, type FactsQuery } from "@/lib/home-facts";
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
  async (q: FactsQuery) => homeFacts(homesFor(await getApartments(q.areaId ? { area_id: q.areaId } : undefined), q)),
  ["browse-facts-2"],
  { revalidate: 600 },
);

const getAreaTypeSearches = unstable_cache(
  async () => {
    const homes = await getApartments();
    return [...new Set(homes.map((h) => h.area_id))].flatMap((id) => areaTypeSearches(homes, id));
  },
  ["area-type-searches"],
  { revalidate: 600 },
);

/** Number of homes and typical rent, for searches by area, bedrooms, house or villa, and short stays only. */
export async function loadBrowseFacts(query: BrowseQuery) {
  const { sort: _sort, ...q } = query;
  if (Object.keys(q).some((k) => !["areaId", "unitType", "propertyType", "maxLeaseMonths"].includes(k))) return null;
  const facts = await getFacts(q);
  return facts.total >= MIN_HOMES ? factsSentence(facts, q) : null;
}

/** "Houses for rent in Hai Chau" and so on, for the page that lists all houses. Most homes first. */
export async function loadAreaSearches(query: BrowseQuery): Promise<Partial<BrowseQuery>[]> {
  const same = (q: Partial<BrowseQuery>) => browseLink({ ...q, areaId: undefined }, []) === browseLink(query, []);
  if (query.areaId) return [];
  return (await getAreaTypeSearches())
    .filter(same)
    .sort((a, b) => b.homes - a.homes)
    .map(({ homes: _homes, ...q }) => q);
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
  const short = query.maxLeaseMonths === SHORT_TERM_MONTHS;
  const tr = serverTr(lang);
  const title = lang === "en" || lang === "vi" ? describeBrowse(query)[lang] : browseTitle(query, tr);
  const n = initial.total.toLocaleString(vi ? "vi-VN" : "en-US");
  const count = !initial.total ? "" : vi ? `${n} căn. ` : `${n} ${initial.total === 1 ? "home" : "homes"}. `;
  if (more) {
    return buildPageMetadata({
      lang,
      title: page > 1 ? `${title} (${page})` : title,
      description: `${title}. ${initial.total ? `${tr(`${n} homes`)}. ` : ""}${tr("Photos and asking rents from local agents and owners, in one list with filters.")}`,
      path: browseCanonical(query, page, areas, initial.total),
      noIndexFollow: initial.apartments.length === 0,
    });
  }
  return buildPageMetadata({
    lang,
    title: page > 1 ? `${title}, ${vi ? "trang" : "page"} ${page}` : title,
    description: vi
      ? `${title}. ${count}${short ? "Thời hạn thuê tối thiểu từ 3 tháng trở xuống. " : ""}Ảnh và giá chào thuê từ môi giới và chủ nhà, trong một danh sách có bộ lọc.`
      : `${title}. ${count}${short ? "Minimum lease of 3 months or less, including monthly rentals. " : ""}Photos and asking rents from local agents and owners, in one list with filters.`,
    path: browseCanonical(query, page, areas, initial.total),
    markdownPath: browseLink(query, areas, page).replace("/apartments", "/apartments.md"),
    noIndexFollow: initial.apartments.length === 0,
  });
}
