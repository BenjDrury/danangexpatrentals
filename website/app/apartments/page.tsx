import type { Metadata } from "next";
import { T } from "@/components/T";
import { Section } from "../components/sections";
import { TrackedLink } from "../components/TrackedLink";
import { CONTENT_CONTAINER, SECTION_PADDING } from "../lib/constants";
import { EnglishOnly } from "@/components/EnglishOnly";
import { homeListJsonLd, lastListingUpdate } from "@/lib/listing-jsonld";
import { ListingsUpdated } from "../components/ListingsUpdated";
import { browseLink, describeBrowse } from "@/lib/apartment-search-params";
import { PopularSearches } from "../components/PopularSearches";
import { browseMetadata, loadAreaSearches, loadBrowse, loadBrowseFacts, type BrowseSearchParams } from "./load";
import { BrowseHeading } from "./BrowseHeading";
import { BrowseFacts, BrowseLead } from "./BrowseFacts";
import { ApartmentsBrowse } from "./ApartmentsBrowse";

type Props = { searchParams: BrowseSearchParams };

/** The cards under "What we help you find" are stored in English in the database. */
const TYPE_CARDS_VI: Record<string, string> = {
  "Studios under $350": "Studio dưới $350",
  "Compact, often in An Thuong or near the beach. Good for solo remote workers.": "Nhỏ gọn, thường ở An Thượng hoặc gần biển. Hợp với người làm việc từ xa ở một mình.",
  "1BR near beach": "1 phòng ngủ gần biển",
  "My Khe and nearby. Walking distance to sand and cafes. Typically $400–600/month.": "Mỹ Khê và khu lân cận. Đi bộ được ra biển và quán cà phê. Thường từ $400–600/tháng.",
  "Serviced apartments": "Căn hộ dịch vụ",
  "Cleaning included, flexible terms. Ideal for short stays or less hassle.": "Có dọn phòng, thời hạn linh hoạt. Hợp để ở ngắn ngày hoặc muốn đỡ việc nhà.",
  "Long-term rentals": "Thuê dài hạn",
  "6–12 month leases. Better rates and more choice when you commit longer.": "Hợp đồng 6–12 tháng. Thuê lâu hơn thì giá tốt hơn và nhiều lựa chọn hơn.",
  "Short-term options": "Thuê ngắn hạn",
  "1–3 months. We can find monthly rentals and serviced options.": "1–3 tháng. Chúng tôi tìm được nhà thuê theo tháng và căn hộ dịch vụ.",
};

export function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return browseMetadata(searchParams);
}

export default async function ApartmentsPage({ searchParams }: Props) {
  const { areas, counts, apartmentTypes, updated, query, page, offset, initial } = await loadBrowse(searchParams);
  const [facts, areaSearches] = await Promise.all([loadBrowseFacts(query), loadAreaSearches(query)]);

  const areaRefs = areas.map(({ id, name, canonical_area_name }) => ({ id, name, canonical_area_name }));
  const path = browseLink(query, areas, page);
  const homes = homeListJsonLd({
    name: describeBrowse(query).en,
    path,
    homes: initial.apartments,
    total: initial.total,
    offset,
    // The full list changes with any listing; a filtered one only with the homes in it.
    dateModified: (path === "/apartments" && updated) || lastListingUpdate(initial.apartments),
  });

  return (
    <div className="min-h-screen bg-foam">
      <EnglishOnly>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homes) }} />
      </EnglishOnly>
      <header className="bg-foam pb-5 pt-24 sm:pt-28">
        <div className={CONTENT_CONTAINER}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
                <BrowseHeading areas={areaRefs} />
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted sm:text-base">
                <BrowseLead facts={facts} query={query} areas={areaRefs}>
                  <T
                    en="Homes from local agents and owners, with photos, rent and lease terms."
                    vi="Nhà từ môi giới và chủ nhà địa phương, có ảnh, giá thuê và điều kiện thuê."
                  />
                </BrowseLead>
              </p>
              <ListingsUpdated date={updated} className="mt-2" />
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
          {/* Homes and rent open the page; the details come below the homes, as visitors come for the list. */}
          {facts && <BrowseFacts facts={facts} query={query} areaSearches={areaSearches} areas={areaRefs} />}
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
                <h3 className="font-display text-xl font-semibold text-charcoal"><T en={card.title} vi={TYPE_CARDS_VI[card.title] ?? card.title} /></h3>
                <p className="mt-3 text-muted leading-relaxed"><T en={card.desc} vi={TYPE_CARDS_VI[card.desc] ?? card.desc} /></p>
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
