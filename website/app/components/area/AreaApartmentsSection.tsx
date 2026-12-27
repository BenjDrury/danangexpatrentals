import type { Apartment, Area } from "types";
import { T } from "@/components/T";
import { Section } from "@/app/components/sections";
import { CtaButton } from "@/app/components/CtaButton";
import { BrowseTitle } from "../BrowseTitle";
import { TrackedLink } from "@/app/components/TrackedLink";
import { browseLink, describeBrowse, searchPlace, type BrowseQuery } from "@/lib/apartment-search-params";
import { areaDisplayName } from "@/lib/area-utils";
import type { HomeFacts } from "@/lib/home-facts";
import { mixPartners } from "@/lib/listing-score";
import { ApartmentCard } from "./ApartmentCard";

/** Enough to choose from. The rest are on /apartments, so this page stays light to open. */
const HOMES_SHOWN = 24;

type Props = { area: Area; apartments: Apartment[]; facts: HomeFacts };

export function AreaApartmentsSection({ area, apartments, facts }: Props) {
  const areaName = areaDisplayName(area);
  const place = searchPlace(area.id);
  const contactHref = `/contact?${new URLSearchParams({ areaId: area.id, preferred_area: areaName })}`;
  const allHref = browseLink({ areaId: area.id }, [area]);
  const shown = mixPartners(apartments, true).slice(0, HOMES_SHOWN);

  const searches: Partial<BrowseQuery>[] = [
    ...facts.rows.map((r) => ({ unitType: r.unitType })),
    ...(facts.beach > 0 ? [{ features: ["beach" as const] }] : []),
    ...(facts.pets > 0 ? [{ features: ["pets" as const] }] : []),
    ...(facts.furnished > 0 ? [{ furnishedOnly: true }] : []),
  ];

  return (
    <Section id="listings" bg="bg-white" className="!py-12 sm:!py-16 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
          <T en={`Homes for rent in ${place.en}`} vi={`Nhà cho thuê tại ${place.vi}`} />
        </h2>
        {apartments.length > 0 && (
          <TrackedLink
            href={allHref}
            event="browse_apartments_clicked"
            eventProps={{ source: "area_section", area_id: area.id }}
            className="text-sm font-semibold text-ocean transition hover:text-ocean-deep"
          >
            <T en="Filter and sort →" vi="Lọc và sắp xếp →" />
          </TrackedLink>
        )}
      </div>

      {searches.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2.5">
          {searches.map((q) => {
            const href = browseLink({ areaId: area.id, ...q }, [area]);
            const label = describeBrowse(q, { short: true });
            return (
              <li key={href}>
                <TrackedLink
                  href={href}
                  event="popular_search_clicked"
                  eventProps={{ label: label.en, source: "area_section", area_id: area.id }}
                  className="inline-block rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-charcoal transition hover:border-ocean/50 hover:text-ocean"
                >
                  <BrowseTitle query={{ areaId: area.id, ...q }} short />
                </TrackedLink>
              </li>
            );
          })}
        </ul>
      )}

      {shown.length > 0 ? (
        <>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((apt) => (
              <ApartmentCard key={apt.id} apartment={apt} areaName={areaName} />
            ))}
          </div>
          {apartments.length > shown.length && (
            <div className="mt-10 text-center">
              <CtaButton href={allHref} variant="primary">
                <T en={`See all ${apartments.length} homes`} vi={`Xem tất cả ${apartments.length} căn`} />
              </CtaButton>
            </div>
          )}
        </>
      ) : (
        <div className="mt-8 rounded-2xl border border-line bg-foam/60 px-6 py-10 text-center sm:text-left">
          <p className="max-w-md text-base leading-relaxed text-muted">
            <T
              en={`No listings in ${areaName} right now. Tell us your budget and dates — we’ll find options in 24 hours.`}
              vi={`Hiện chưa có tin đăng nào ở ${areaName}. Hãy cho chúng tôi biết ngân sách và thời gian — chúng tôi sẽ tìm giúp trong 24 giờ.`}
            />
          </p>
          <div className="mt-5">
            <CtaButton href={contactHref} variant="primary">
              <T en="Get apartment matches" vi="Nhận gợi ý căn hộ" />
            </CtaButton>
          </div>
        </div>
      )}
    </Section>
  );
}
