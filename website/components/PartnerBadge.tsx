import Image from "next/image";
import type { Apartment } from "types";
import { T } from "@/components/T";

const SEAL =
  "M24.0 1.8A6.1 6.1 0 0 1 35.1 4.8A6.1 6.1 0 0 1 43.2 12.9A6.1 6.1 0 0 1 46.2 24.0A6.1 6.1 0 0 1 43.2 35.1A6.1 6.1 0 0 1 35.1 43.2A6.1 6.1 0 0 1 24.0 46.2A6.1 6.1 0 0 1 12.9 43.2A6.1 6.1 0 0 1 4.8 35.1A6.1 6.1 0 0 1 1.8 24.0A6.1 6.1 0 0 1 4.8 12.9A6.1 6.1 0 0 1 12.9 4.8A6.1 6.1 0 0 1 24.0 1.8Z";

/** The verified seal with the partner's picture (or first letter) in the middle. Sits in the corner of a listing photo. */
export function PartnerBadge({ badge }: { badge: NonNullable<Apartment["partner_badge"]> }) {
  return (
    <span className="absolute right-2.5 top-2.5 flex h-12 w-12 items-center justify-center drop-shadow-md">
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full text-ocean" fill="currentColor" aria-hidden>
        <path d={SEAL} />
      </svg>
      <span
        aria-hidden
        className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-white text-sm font-semibold text-ocean ring-2 ring-white"
      >
        {badge.photo_url ? (
          <Image src={badge.photo_url} alt="" fill sizes="32px" className="object-cover" />
        ) : (
          badge.initial
        )}
      </span>
      <span className="sr-only">
        <T en="Partner account" vi="Tài khoản đối tác" />
      </span>
    </span>
  );
}
