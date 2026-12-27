"use client";

import { useEffect, useRef } from "react";
import Link from "@/components/Link";
import Image from "next/image";
import type { Apartment } from "types";
import { listingPriceLabel, propertyTypeLabel } from "types";
import { PartnerBadge } from "@/components/PartnerBadge";
import { T } from "@/components/T";
import { propertyTypeLabelVi } from "@/lib/listing-labels-vi";
import { capture } from "@/lib/analytics";
import { apartmentPath } from "@/lib/area-utils";
import { trackSeen } from "@/lib/track-seen";

type ApartmentCardProps = {
  apartment: Apartment;
  areaName: string;
  /** Kept for callers; the card itself now links to the detail page. */
  contactHref?: string;
  /** Search page only: count the listing as seen when the card is on screen. */
  countSeen?: boolean;
};

export function ApartmentCard({ apartment, areaName, countSeen }: ApartmentCardProps) {
  const photo = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (countSeen && photo.current) return trackSeen(photo.current, apartment.id);
  }, [countSeen, apartment.id]);

  const metaParts = [
    apartment.property_type
      ? { en: propertyTypeLabel(apartment.property_type), vi: propertyTypeLabelVi(apartment.property_type) }
      : null,
    apartment.bedrooms ? { en: `${apartment.bedrooms} BR`, vi: `${apartment.bedrooms} PN` } : null,
    apartment.bathrooms != null ? { en: `${apartment.bathrooms} bath`, vi: `${apartment.bathrooms} WC` } : null,
    apartment.size_sqm != null ? { en: `${apartment.size_sqm} m²`, vi: `${apartment.size_sqm} m²` } : null,
  ].filter(Boolean) as { en: string; vi: string }[];
  const lease = apartment.min_lease_months;
  const factParts = [
    apartment.beach_walk_min
      ? { en: `About ${apartment.beach_walk_min} min walk to the beach`, vi: `Đi bộ ra biển khoảng ${apartment.beach_walk_min} phút` }
      : null,
    lease ? { en: `Min. ${lease} ${lease === 1 ? "month" : "months"}`, vi: `Tối thiểu ${lease} tháng` } : null,
  ].filter(Boolean) as { en: string; vi: string }[];

  const listingProps = {
    apartment_id: apartment.id,
    area_id: apartment.area_id,
    area_name: areaName,
  };

  const listingHref = apartmentPath(apartment);

  return (
    <Link
      href={listingHref}
      onClick={() => capture("listing_card_clicked", { ...listingProps, target: "card" })}
      className="group flex flex-col rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean/40 focus-visible:ring-offset-4"
    >
      <span ref={photo} className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
        <Image
          src={apartment.main_image}
          alt={apartment.title}
          fill
          className="object-cover transition duration-700 ease-soft group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        {apartment.from_partner ? <PartnerBadge photo={apartment.partner_photo} /> : null}
      </span>
      <span className="mt-4 flex items-baseline justify-between gap-3">
        <span className="font-display text-xl font-semibold tracking-tight text-charcoal transition group-hover:text-ocean">
          {listingPriceLabel(apartment)}
        </span>
        <span className="truncate text-sm text-muted">{areaName}</span>
      </span>
      <span className="mt-1 block truncate text-base text-charcoal">{apartment.title}</span>
      {metaParts.length > 0 && (
        <span className="mt-1 block text-sm text-muted">
          <T en={metaParts.map((m) => m.en).join(" · ")} vi={metaParts.map((m) => m.vi).join(" · ")} />
        </span>
      )}
      {factParts.length > 0 && (
        <span className="mt-1 block text-sm text-ocean-deep">
          <T en={factParts.map((m) => m.en).join(" · ")} vi={factParts.map((m) => m.vi).join(" · ")} />
        </span>
      )}
    </Link>
  );
}
