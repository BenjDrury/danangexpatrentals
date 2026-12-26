import { listingPriceLabel } from "types";
import { TrackedLink } from "@/app/components/TrackedLink";
import { T } from "@/components/T";
import { apartmentPath } from "@/lib/area-utils";
import type { OtherOffer } from "@/lib/data";

/** Other agents who list what looks like the same home, with their rent. */
export function OtherOffers({ offers }: { offers: OtherOffer[] }) {
  if (offers.length === 0) return null;
  return (
    <div className="mt-6">
      <h2 className="text-sm font-semibold text-charcoal">
        <T en="Also listed by other agents" vi="Môi giới khác cũng đăng căn này" />
      </h2>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {offers.map(({ apartment, agent }) => (
          <li key={apartment.id}>
            <TrackedLink
              href={apartmentPath(apartment)}
              event="listing_card_clicked"
              eventProps={{ apartment_id: apartment.id, area_id: apartment.area_id, target: "other_offer" }}
              className="flex items-baseline justify-between gap-4 py-3 text-sm transition hover:text-ocean"
            >
              <span className="min-w-0 truncate font-medium text-charcoal">{agent ?? <T en="Another agent" vi="Môi giới khác" />}</span>
              <span className="shrink-0 font-semibold text-ocean">{listingPriceLabel(apartment)} →</span>
            </TrackedLink>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">
        <T
          en="Matched by street, bedrooms, rent, and size or description. It is most likely the same home."
          vi="So khớp theo đường, số phòng ngủ, giá thuê và diện tích hoặc mô tả. Nhiều khả năng là cùng một căn."
        />
      </p>
    </div>
  );
}
