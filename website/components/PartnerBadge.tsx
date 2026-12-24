import { T } from "@/components/T";

const SEAL =
  "M24.0 1.8A6.1 6.1 0 0 1 35.1 4.8A6.1 6.1 0 0 1 43.2 12.9A6.1 6.1 0 0 1 46.2 24.0A6.1 6.1 0 0 1 43.2 35.1A6.1 6.1 0 0 1 35.1 43.2A6.1 6.1 0 0 1 24.0 46.2A6.1 6.1 0 0 1 12.9 43.2A6.1 6.1 0 0 1 4.8 35.1A6.1 6.1 0 0 1 1.8 24.0A6.1 6.1 0 0 1 4.8 12.9A6.1 6.1 0 0 1 12.9 4.8A6.1 6.1 0 0 1 24.0 1.8Z";

/** The verified seal with a checkmark. Sits in the corner of a partner's listing photo. */
export function PartnerBadge() {
  return (
    <span className="absolute right-2.5 top-2.5 drop-shadow-md">
      <svg viewBox="-2 -2 52 52" className="h-6 w-6" aria-hidden>
        <path d={SEAL} className="fill-ocean stroke-white" strokeWidth={3} />
        <path d="M15.5 24.8l6 6 11.5-12.6" fill="none" className="stroke-white" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only">
        <T en="Partner account" vi="Tài khoản đối tác" />
      </span>
    </span>
  );
}
