import type { Metadata } from "next";
import { T } from "@/components/T";
import { Section } from "../components/sections";
import { TrackedLink } from "../components/TrackedLink";
import { CONTENT_CONTAINER, SECTION_PADDING } from "../lib/constants";
import { getAreas, getApartmentTypes, getPublicApartmentCounts, searchPublicApartments } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";
import { ApartmentsBrowse } from "./ApartmentsBrowse";

/** Revalidate listing pages so soft nav can hit a warm cache. */
export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Apartments for rent in Da Nang",
  description:
    "Apartments for rent in Da Nang for expats and remote workers. Asking prices, listing photos, honest neighbourhood guidance.",
  path: "/apartments",
});

export default async function ApartmentsPage() {
  // First page and per-area counts only; the browser fetches further pages from /api/apartments/search.
  const [initial, counts, apartmentTypes, areas] = await Promise.all([
    searchPublicApartments({}, "recommended", 0, 9),
    getPublicApartmentCounts(),
    getApartmentTypes(),
    getAreas(),
  ]);

  return (
    <div className="min-h-screen bg-foam">
      <header className="bg-foam pb-5 pt-24 sm:pt-28">
        <div className={CONTENT_CONTAINER}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
                <T en="Apartments in Da Nang" vi="Căn hộ cho thuê tại Đà Nẵng" />
              </h1>
              <p className="mt-1 text-sm text-muted sm:text-base">
                <T en="Homes with photos and asking prices." vi="Nhà có ảnh và giá chào thuê." />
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
          <ApartmentsBrowse initial={initial} counts={counts} areas={areas} />
        </div>
      </section>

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
