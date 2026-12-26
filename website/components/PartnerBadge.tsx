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

/** Corner of a partner's listing photo: their own picture or the seal, with the words next to it. */
export function PartnerBadge({ photo }: { photo?: string | null }) {
  return (
    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 py-1 pl-1 pr-3 text-xs font-semibold text-ocean-deep shadow-md">
      {photo ? (
        <span className="relative block h-6 w-6 overflow-hidden rounded-full bg-white">
          <Image src={photo} alt="" fill sizes="24px" className="object-cover" />
        </span>
      ) : null}
      <Seal className="h-[18px] w-[18px]" />
      <T en="Partner account" vi="Tài khoản đối tác" />
    </span>
  );
}
