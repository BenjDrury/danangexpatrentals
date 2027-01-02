import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import type { Area } from "types";
import {
  BROWSE_PER_PAGE,
  LANDING_QUERIES,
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
import { MIN_HOMES, areaTypeSearches, factsSentence, homeFacts, rentsSummary, type FactsQuery } from "@/lib/home-facts";
import { getApartmentTypes, getApartments, getAreas, getLastListingUpdate, getPublicApartmentCounts, searchPublicApartmentRents, searchPublicApartments } from "@/lib/data";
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
  async (q: FactsQuery) => homeFacts(await searchPublicApartmentRents(q)),
  ["browse-facts-3"],
  { revalidate: 600 },
);

const getAreaTypeSearches = unstable_cache(
  async () => {
    const homes = await getApartments();
    return [...new Set(homes.map((h) => h.area_id))].flatMap((id) => areaTypeSearches(homes, id));
  },
  ["area-type-searches-2"],
  { revalidate: 600 },
);

/** Number of homes and typical rent, for the searches that are a page of their own, and for area, bedrooms, type and stay. */
async function loadFacts(query: BrowseQuery) {
  const { sort: _sort, ...q } = query;
  const simple = Object.keys(q).every((k) => ["areaId", "unitType", "propertyType", "maxLeaseMonths"].includes(k));
  const landing = LANDING_QUERIES.some((l) => browseLink(l, []) === browseLink(q, []));
  const nearBeach = q.areaId && browseLink({ ...q, areaId: undefined }, []) === browseLink({ features: ["beach"] }, []);
  if (!simple && !landing && !nearBeach) return null;
  const facts = await getFacts(q);
  return facts.total >= MIN_HOMES ? { facts, q } : null;
}

export async function loadBrowseFacts(query: BrowseQuery) {
  const found = await loadFacts(query);
  return found && factsSentence(found.facts, found.q);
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
  const found = await loadFacts(query);
  // The same figure as the sentence that opens the page.
  const total = found?.facts.total ?? initial.total;
  const n = total.toLocaleString(vi ? "vi-VN" : "en-US");
  const count = !total ? "" : vi ? `${n} căn. ` : `${n} ${total === 1 ? "home" : "homes"}. `;
  if (more) {
    const rents = found ? rentsSummary(found.facts, found.q).en.trim() : "";
    return buildPageMetadata({
      lang,
      title: page > 1 ? `${title} (${page})` : title,
      description: `${title}. ${total ? `${tr(`${n} homes`)}. ` : ""}${rents && `${tr(rents)} `}${tr("Photos and asking rents from local agents and owners, in one list with filters.")}`,
      path: browseCanonical(query, page, areas, initial.total),
      noIndexFollow: initial.apartments.length === 0,
    });
  }
  const rents = found ? rentsSummary(found.facts, found.q)[lang] : "";
  return buildPageMetadata({
    lang,
    title: page > 1 ? `${title}, ${vi ? "trang" : "page"} ${page}` : title,
    description: vi
      ? `${title}. ${count}${rents}${short ? "Thời hạn thuê tối thiểu từ 3 tháng trở xuống. " : ""}Ảnh và giá chào thuê từ môi giới và chủ nhà, trong một danh sách có bộ lọc.`
      : `${title}. ${count}${rents}${short ? "Minimum lease of 3 months or less, including monthly rentals. " : ""}Photos and asking rents from local agents and owners, in one list with filters.`,
    path: browseCanonical(query, page, areas, initial.total),
    markdownPath: browseLink(query, areas, page).replace("/apartments", "/apartments.md"),
    noIndexFollow: initial.apartments.length === 0,
  });
}
