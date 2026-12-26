import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { T } from "@/components/T";
import { Section } from "../components/sections";
import { TrackedLink } from "../components/TrackedLink";
import { CONTENT_CONTAINER, SECTION_PADDING } from "../lib/constants";
import { getAreas, getApartmentTypes, getPublicApartmentCounts, searchPublicApartments } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";
import {
  BROWSE_PER_PAGE,
  browseCanonical,
  browseLink,
  browseQueryToParams,
  describeBrowse,
  linkToBrowseQuery,
  paramsToBrowseQuery,
} from "@/lib/apartment-search-params";
import { PopularSearches } from "../components/PopularSearches";
import { BrowseHeading } from "./BrowseHeading";
import { ApartmentsBrowse } from "./ApartmentsBrowse";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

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

async function load(searchParams: Props["searchParams"]) {
  const [raw, [areas, counts, apartmentTypes]] = await Promise.all([searchParams, getBrowseData()]);
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) if (v != null) params.set(k, String(Array.isArray(v) ? v[0] : v));
  const { query, page } = linkToBrowseQuery(params, areas);
  const offset = (page - 1) * BROWSE_PER_PAGE;
  const initial = await getHomes(browseQueryToParams(query).toString(), offset);
  return { areas, counts, apartmentTypes, query, page, offset, initial };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { query, page, areas, initial } = await load(searchParams);
  const title = describeBrowse(query).en;
  const count = initial.total ? `${initial.total.toLocaleString("en-US")} ${initial.total === 1 ? "home" : "homes"}. ` : "";
  return buildPageMetadata({
    title: page > 1 ? `${title}, page ${page}` : title,
    description: `${title}. ${count}Photos, asking rent, deposit and minimum lease from local agents and owners, in one list with filters.`,
    path: browseCanonical(query, page, areas),
    noIndexFollow: initial.apartments.length === 0,
  });
}

export default async function ApartmentsPage({ searchParams }: Props) {
  const { areas, counts, apartmentTypes, query, offset, initial } = await load(searchParams);

  return (
    <div className="min-h-screen bg-foam">
      <header className="bg-foam pb-5 pt-24 sm:pt-28">
        <div className={CONTENT_CONTAINER}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
                <BrowseHeading areas={areas.map(({ id, name, canonical_area_name }) => ({ id, name, canonical_area_name }))} />
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted sm:text-base">
                <T
                  en="Skip the Facebook group scroll. Homes from local agents and owners are in one list, with photos, rent and filters, and each comes off 30 days after it was last posted or confirmed."
                  vi="Khỏi phải lướt từng nhóm Facebook. Nhà từ môi giới và chủ nhà địa phương nằm trong một danh sách, có ảnh, giá thuê và bộ lọc; mỗi căn được gỡ sau 30 ngày kể từ lần đăng hoặc xác nhận gần nhất."
                />
              </p>
            </div>
            <TrackedLink
              href="/contact"
              event="contact_cta_clicked"
              eventProps={{ source: "apartments_header" }}
              className="text-sm font-semibold text-ocean transition hover:text-ocean-deep"
            >
              <T en="Get help finding one →" vi="Nhờ chúng tôi tìm giúp →" />
            </TrackedLink>
          </div>
        </div>
      </header>

      <section className="w-full bg-white py-8 sm:py-10">
        <div className={CONTENT_CONTAINER}>
          {/* A new address is a new list: the key resets filters and "show more". */}
          <ApartmentsBrowse
            key={browseLink(query, areas) + offset}
            initial={initial}
            query={query}
            offset={offset}
            counts={counts}
            areas={areas}
          />
        </div>
      </section>

      <Section bg="bg-foam">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
          <T en="Popular searches" vi="Tìm kiếm phổ biến" />
        </h2>
        <div className="mt-6">
          <PopularSearches areas={areas} source="apartments" />
        </div>
      </Section>

      {apartmentTypes.length > 0 ? (
        <Section bg="bg-sand/40">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
            <T en="What we help you find" vi="Chúng tôi giúp bạn tìm gì" />
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {apartmentTypes.map((card) => (
              <div key={card.id} className="border-t border-line pt-6">
                <h3 className="font-display text-xl font-semibold text-charcoal">{card.title}</h3>
                <p className="mt-3 text-muted leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
          <TrackedLink
            href="/contact"
            event="contact_cta_clicked"
            eventProps={{ source: "apartments_types" }}
            className="mt-12 inline-flex text-sm font-semibold text-ocean transition hover:text-ocean-deep"
          >
            <T en="Tell us your budget — get matched →" vi="Cho chúng tôi biết ngân sách — nhận gợi ý phù hợp →" />
          </TrackedLink>
        </Section>
      ) : null}

      <Section bg="bg-foam">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
          <T en="Useful next steps" vi="Bước tiếp theo hữu ích" />
        </h2>
        <ul className="mt-8 divide-y divide-line border-y border-line max-w-2xl">
          <li>
            <TrackedLink
              href="/areas"
              event="footer_link_clicked"
              eventProps={{ label: "Neighbourhoods", source: "apartments_related" }}
              className="flex justify-between gap-4 py-5 text-base font-semibold text-charcoal transition hover:text-ocean"
            >
              <T en="Neighbourhood guides" vi="Cẩm nang khu vực" />
              <span aria-hidden>→</span>
            </TrackedLink>
          </li>
          <li>
            <TrackedLink
              href="/moving-guide/cost-of-living"
              event="footer_link_clicked"
              eventProps={{ label: "Cost of living", source: "apartments_related" }}
              className="flex justify-between gap-4 py-5 text-base font-semibold text-charcoal transition hover:text-ocean"
            >
              <T en="Cost of living in Da Nang" vi="Chi phí sinh hoạt ở Đà Nẵng" />
              <span aria-hidden>→</span>
            </TrackedLink>
          </li>
          <li>
            <TrackedLink
              href="/avoid-scams"
              event="footer_link_clicked"
              eventProps={{ label: "Avoid scams", source: "apartments_related" }}
              className="flex justify-between gap-4 py-5 text-base font-semibold text-charcoal transition hover:text-ocean"
            >
              <T en="How to avoid rental scams" vi="Cách tránh lừa đảo thuê nhà" />
              <span aria-hidden>→</span>
            </TrackedLink>
          </li>
        </ul>
      </Section>
    </div>
  );
}
