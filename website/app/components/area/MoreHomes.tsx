import type { Apartment, Area } from "types";
import { T } from "@/components/T";
import { CONTENT_CONTAINER } from "@/app/lib/constants";
import { browseLink, type BrowseQuery } from "@/lib/apartment-search-params";
import { areaDisplayName } from "@/lib/area-utils";
import { searchPublicApartments } from "@/lib/data";
import { BrowseTitle } from "../BrowseTitle";
import { TrackedLink } from "../TrackedLink";
import { ApartmentCard } from "./ApartmentCard";

const COUNT = 6;
const UNITS = ["studio", "1br", "2br", "3br"] as const;

/** Homes like this one: same area and bedrooms within 30% of the rent, then the same area and bedrooms at any rent. */
export async function MoreHomes({ apartment, area }: { apartment: Apartment; area: Area | null }) {
  const same: BrowseQuery = {
    sort: "recommended",
    areaId: apartment.area_id,
    unitType: UNITS[Math.min(3, Math.max(0, apartment.bedrooms))],
  };
  const { sort, ...filters } = same;
  const rent = apartment.price;
  const [near, any] = await Promise.all([
    rent > 0
      ? searchPublicApartments({ ...filters, minPrice: Math.round(rent * 0.7), maxPrice: Math.round(rent * 1.3) }, sort, 0, COUNT + 1)
      : null,
    searchPublicApartments(filters, sort, 0, COUNT * 2 + 1),
  ]);
  const homes = [...new Map([...(near?.apartments ?? []), ...any.apartments].map((a) => [a.id, a])).values()]
    .filter((a) => a.id !== apartment.id)
    .slice(0, COUNT);
  if (homes.length === 0) return null;
  const areaName = area ? areaDisplayName(area) : "Da Nang";

  return (
    <section className="w-full bg-foam py-14 sm:py-16">
      <div className={CONTENT_CONTAINER}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
            <T en={`Similar homes in ${areaName}`} vi={`Nhà tương tự ở ${areaName}`} />
          </h2>
          <TrackedLink
            href={browseLink(same, area ? [area] : [])}
            event="explore_apartments_clicked"
            eventProps={{ source: "listing_similar" }}
            className="text-sm font-semibold text-ocean transition hover:text-ocean-deep"
          >
            {/* Says where it leads, for visitors and search engines. */}
            <BrowseTitle query={same} /> ({any.total}) →
          </TrackedLink>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {homes.map((a) => (
            <ApartmentCard key={a.id} apartment={a} areaName={areaName} />
          ))}
        </div>
      </div>
    </section>
  );
}
