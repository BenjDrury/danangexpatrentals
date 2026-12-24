"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";

export type ProfileScene = "photo" | "name" | "contact";

const SEAL =
  "M24.0 1.8A6.1 6.1 0 0 1 35.1 4.8A6.1 6.1 0 0 1 43.2 12.9A6.1 6.1 0 0 1 46.2 24.0A6.1 6.1 0 0 1 43.2 35.1A6.1 6.1 0 0 1 35.1 43.2A6.1 6.1 0 0 1 24.0 46.2A6.1 6.1 0 0 1 12.9 43.2A6.1 6.1 0 0 1 4.8 35.1A6.1 6.1 0 0 1 1.8 24.0A6.1 6.1 0 0 1 4.8 12.9A6.1 6.1 0 0 1 12.9 4.8A6.1 6.1 0 0 1 24.0 1.8Z";

/** Same mark as website/components/PartnerBadge.tsx. */
function Seal({ className }: { className: string }) {
  return (
    <svg viewBox="-2 -2 52 52" className={className}>
      <path d={SEAL} className="fill-ocean stroke-white" strokeWidth={3} />
      <path d="M15.5 24.8l6 6 11.5-12.6" fill="none" className="stroke-white" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Their own picture, or a drawn stand-in while they have none. */
function Face({ photo, className }: { photo: string | null; className: string }) {
  return (
    <span className={`block shrink-0 overflow-hidden rounded-full bg-coral-soft ${className}`}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="h-full w-full object-cover" />
      ) : (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <path d="M5 40c1-9 7-13 15-13s14 4 15 13z" className="fill-ocean" />
          <circle cx="20" cy="17" r="8" fill="#e8b996" />
          <path d="M11.5 17c0-7 4-10 8.5-10s8.5 3 8.5 10c-2-4-5-5-8.5-5s-6.5 1-8.5 5z" className="fill-charcoal" />
        </svg>
      )}
    </span>
  );
}

function Home() {
  return (
    <svg viewBox="0 0 160 96" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <rect width="160" height="96" fill="#cfe3e6" />
      <rect x="22" y="30" width="62" height="66" fill="#f4ead9" />
      <rect x="92" y="46" width="48" height="50" fill="#e4d3b8" />
      {[38, 58, 78].map((y) => (
        <g key={y} fill="#7fa6ae">
          <rect x="31" y={y} width="16" height="11" rx="1" />
          <rect x="58" y={y} width="16" height="11" rx="1" />
        </g>
      ))}
      <rect x="102" y="56" width="28" height="12" rx="1" fill="#7fa6ae" />
    </svg>
  );
}

function ListedBy({ name, photo, initialOnly }: { name: string; photo: string | null; initialOnly?: boolean }) {
  const { t } = useLocale();
  return (
    <div className="flex items-center gap-2.5">
      {initialOnly ? (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ocean/10 text-sm font-semibold text-ocean">
          {name.charAt(0).toUpperCase()}
        </span>
      ) : (
        <Face photo={photo} className="h-9 w-9" />
      )}
      <div className="min-w-0">
        <p className="text-[0.6rem] uppercase tracking-wide text-muted">{t("profileTour.listedBy")}</p>
        <p className="truncate text-xs font-semibold text-charcoal">{name}</p>
      </div>
    </div>
  );
}

function MiniListing({ label, name, photo, withPhoto }: { label: string; name: string; photo: string | null; withPhoto: boolean }) {
  return (
    <div className="min-w-0 flex-1">
      <p className={`mb-1.5 text-xs font-semibold ${withPhoto ? "text-ocean" : "text-muted"}`}>{label}</p>
      <div className={`overflow-hidden rounded-xl border bg-white ${withPhoto ? "border-ocean/50 shadow-md" : "border-line"}`}>
        <div className="relative h-24">
          <Home />
          <span className="absolute right-2 top-2 drop-shadow-md">
            {withPhoto ? (
              <span className="relative block h-9 w-9">
                <Face photo={photo} className="h-9 w-9 ring-2 ring-white" />
                <Seal className="absolute -bottom-1.5 -right-1.5 h-5 w-5" />
              </span>
            ) : (
              <Seal className="h-6 w-6" />
            )}
          </span>
        </div>
        <div className="p-2.5">
          <ListedBy name={name} photo={photo} initialOnly={!withPhoto} />
        </div>
      </div>
    </div>
  );
}

/** What the company profile changes on the public listing page. Keep in step with the website. */
export function ProfilePreview({ scene, name, photo }: { scene: ProfileScene; name: string; photo: string | null }) {
  const { t } = useLocale();

  if (scene === "photo") {
    return (
      <div className="flex gap-3 rounded-xl bg-foam p-3" aria-hidden>
        <MiniListing label={t("profileTour.without")} name={name} photo={photo} withPhoto={false} />
        <MiniListing label={t("profileTour.with")} name={name} photo={photo} withPhoto />
      </div>
    );
  }

  if (scene === "name") {
    return (
      <div className="rounded-xl bg-foam p-3" aria-hidden>
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="h-20">
            <Home />
          </div>
          <div className="flex items-center gap-3 p-3">
            <Face photo={photo} className="h-11 w-11" />
            <div className="min-w-0">
              <p className="text-[0.65rem] uppercase tracking-wide text-muted">{t("profileTour.listedBy")}</p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="min-w-0 truncate rounded bg-coral-soft px-1.5 py-0.5 text-sm font-semibold text-charcoal ring-2 ring-coral/50">
                  {name}
                </span>
                <span className="rounded-full bg-ocean/10 px-2 py-0.5 text-[0.65rem] font-semibold text-ocean">
                  {t("profileTour.partner")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5 rounded-xl bg-foam p-3" aria-hidden>
      <div className="rounded-xl border border-line bg-white p-3">
        <p className="mb-2 text-xs font-semibold text-muted">{t("profileTour.rentersSee")}</p>
        <ListedBy name={name} photo={photo} />
      </div>
      <div className="rounded-xl border border-ocean/40 bg-white p-3">
        <p className="mb-2 text-xs font-semibold text-ocean">{t("profileTour.youGet")}</p>
        <p className="w-fit rounded-2xl rounded-tl-sm bg-palm-soft px-3 py-2 text-xs text-charcoal">{t("profileTour.message")}</p>
      </div>
    </div>
  );
}
