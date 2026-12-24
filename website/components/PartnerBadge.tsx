import Image from "next/image";
import { T } from "@/components/T";

const SEAL =
  "M24.0 1.8A6.1 6.1 0 0 1 35.1 4.8A6.1 6.1 0 0 1 43.2 12.9A6.1 6.1 0 0 1 46.2 24.0A6.1 6.1 0 0 1 43.2 35.1A6.1 6.1 0 0 1 35.1 43.2A6.1 6.1 0 0 1 24.0 46.2A6.1 6.1 0 0 1 12.9 43.2A6.1 6.1 0 0 1 4.8 35.1A6.1 6.1 0 0 1 1.8 24.0A6.1 6.1 0 0 1 4.8 12.9A6.1 6.1 0 0 1 12.9 4.8A6.1 6.1 0 0 1 24.0 1.8Z";

function Seal({ className }: { className: string }) {
  return (
    <svg viewBox="-2 -2 52 52" className={className} aria-hidden>
      <path d={SEAL} className="fill-ocean stroke-white" strokeWidth={3} />
      <path d="M15.5 24.8l6 6 11.5-12.6" fill="none" className="stroke-white" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Corner of a partner's listing photo: their own picture with the seal on its edge, or just the seal. */
export function PartnerBadge({ photo }: { photo?: string | null }) {
  return (
    <span className="absolute right-2.5 top-2.5 drop-shadow-md">
      {photo ? (
        <span className="relative block h-9 w-9">
          <span className="relative block h-full w-full overflow-hidden rounded-full bg-white ring-2 ring-white">
            <Image src={photo} alt="" fill sizes="36px" className="object-cover" />
          </span>
          <Seal className="absolute -bottom-1.5 -right-1.5 h-5 w-5" />
        </span>
      ) : (
        <Seal className="h-6 w-6" />
      )}
      <span className="sr-only">
        <T en="Partner account" vi="Tài khoản đối tác" />
      </span>
    </span>
  );
}
