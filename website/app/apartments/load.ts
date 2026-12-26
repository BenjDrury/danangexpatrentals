import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import {
  BROWSE_PER_PAGE,
  browseCanonical,
  browseQueryToParams,
  describeBrowse,
  linkToBrowseQuery,
  paramsToBrowseQuery,
} from "@/lib/apartment-search-params";
import { getApartmentTypes, getAreas, getPublicApartmentCounts, searchPublicApartments } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";

export type BrowseSearchParams = Promise<Record<string, string | string[] | undefined>>;

// The page reads its filters from the address, so it renders per request; the data behind it is cached for a minute.
const getBrowseData = unstable_cache(
  () => Promise.all([getAreas(), getPublicApartmentCounts(), getApartmentTypes()]),
  ["browse-data"],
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

export async function loadBrowse(searchParams: BrowseSearchParams) {
  const [raw, [areas, counts, apartmentTypes]] = await Promise.all([searchParams, getBrowseData()]);
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) if (v != null) params.set(k, String(Array.isArray(v) ? v[0] : v));
  const { query, page } = linkToBrowseQuery(params, areas);
  const offset = (page - 1) * BROWSE_PER_PAGE;
  const initial = await getHomes(browseQueryToParams(query).toString(), offset);
  return { areas, counts, apartmentTypes, query, page, offset, initial };
}

export async function browseMetadata(searchParams: BrowseSearchParams, lang: "en" | "vi" = "en"): Promise<Metadata> {
  const { query, page, areas, initial } = await loadBrowse(searchParams);
  const vi = lang === "vi";
  const title = describeBrowse(query)[lang];
  const n = initial.total.toLocaleString(vi ? "vi-VN" : "en-US");
  const count = !initial.total ? "" : vi ? `${n} căn. ` : `${n} ${initial.total === 1 ? "home" : "homes"}. `;
  return buildPageMetadata({
    lang,
    title: page > 1 ? `${title}, ${vi ? "trang" : "page"} ${page}` : title,
    description: vi
      ? `${title}. ${count}Ảnh, giá chào thuê, tiền cọc và thời gian thuê tối thiểu từ môi giới và chủ nhà, trong một danh sách có bộ lọc.`
      : `${title}. ${count}Photos, asking rent, deposit and minimum lease from local agents and owners, in one list with filters.`,
    path: browseCanonical(query, page, areas),
    noIndexFollow: initial.apartments.length === 0,
  });
}
