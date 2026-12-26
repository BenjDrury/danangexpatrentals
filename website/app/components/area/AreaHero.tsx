import { areaVi } from "@/lib/area-vi";
import Image from "next/image";
import { T } from "@/components/T";
import Link from "@/components/Link";
import type { Area } from "types";
import { CONTENT_CONTAINER } from "@/app/lib/constants";
import { WHATSAPP_URL } from "@/app/lib/contact-links";
import { CtaButton } from "@/app/components/CtaButton";
import {
  expatScoreOutOfTen,
  formatScoreOutOfTen,
  parseIntensity,
  titleCasePhrase,
} from "@/lib/area-display";
import { searchPlace } from "@/lib/apartment-search-params";
import { areaDisplayName, formatAliases, getWhoTags } from "@/lib/area-utils";
import {
  LeaseMeter,
  LevelMeter,
  MeterCard,
  PercentMeter,
  ScoreMeter,
} from "./AreaMeters";

type AreaHeroProps = {
  area: Area;
};

export function AreaHero({ area }: AreaHeroProps) {
  const contactWithArea = `/contact?areaId=${encodeURIComponent(area.id)}&preferred_area=${encodeURIComponent(areaDisplayName(area))}`;
  const score10 = expatScoreOutOfTen(area.expat_suitability_score);
  const scoreDisplay = formatScoreOutOfTen(area.expat_suitability_score);
  const nightlife = parseIntensity(area.nightlife_intensity);
  const furnishedPct =
    area.furnished_availability_pct_est != null
      ? Math.round(Math.min(100, Math.max(0, area.furnished_availability_pct_est)))
      : null;
  const leaseMonths =
    area.avg_lease_term_months != null && area.avg_lease_term_months > 0
      ? area.avg_lease_term_months
      : null;

  const place = searchPlace(area.id);
  const image = area.images?.find(Boolean) ?? null;
  const aliases = formatAliases(area.aliases);
  const vibe = area.vibe?.trim() ? titleCasePhrase(area.vibe.trim()) : null;
  const whoTags = getWhoTags(area.who).map(titleCasePhrase);

  const vi = areaVi(area);

  const hasMeters =
    (score10 != null && scoreDisplay != null) ||
    nightlife != null ||
    furnishedPct != null ||
    leaseMonths != null;

  return (
    <section className="relative flex min-h-[70svh] items-end overflow-hidden sm:min-h-[75svh]">
      <div className="absolute inset-0">
        {image ? (
          <Image
            src={image}
            alt={`${areaDisplayName(area)}, Da Nang / Đà Nẵng`}
            fill
            className="object-cover object-center animate-soft-zoom"
            sizes="100vw"
            priority
          />
        ) : (
          <div className="absolute inset-0" style={{ backgroundColor: "#1e4f5a" }} aria-hidden />
        )}
        <div className="hero-scrim" aria-hidden />
      </div>

      <div className={`relative z-10 w-full ${CONTENT_CONTAINER} pb-14 pt-28 sm:pb-20 sm:pt-36`}>
        <Link
          href="/areas"
          className="inline-flex text-sm font-medium hero-copy-muted transition hover:opacity-100"
        >
          ← <T en="All neighbourhoods" vi="Tất cả khu vực" />
        </Link>

        <p className="animate-fade-up mt-6 font-display text-sm font-medium hero-copy sm:text-base">
          <T en="Homes and neighbourhood guide" vi="Nhà cho thuê và cẩm nang khu vực" />
        </p>
        <h1 className="animate-fade-up-delay mt-3 font-display text-4xl font-semibold tracking-tight text-balance hero-copy sm:text-5xl lg:text-[3.5rem]">
          <T en={`Apartments for rent in ${place.en}`} vi={`Căn hộ cho thuê tại ${place.vi}`} />
        </h1>
        {(aliases || vibe) && (
          <p className="animate-fade-up-delay mt-3 max-w-xl text-lg hero-copy-muted sm:text-xl">
            <T
              en={[aliases, vibe].filter(Boolean).join(" · ")}
              vi={[vi.aliases ?? aliases, vi.vibe ?? vibe].filter(Boolean).join(" · ")}
            />
          </p>
        )}
        {whoTags.length > 0 && (
          <p className="animate-fade-up-delay-2 mt-4 max-w-xl text-base leading-relaxed hero-copy-muted">
            <T en="Best for" vi="Phù hợp với" /> <T en={whoTags.join(" · ")} vi={vi.who ?? whoTags.join(" · ")} />
          </p>
        )}

        {hasMeters && (
          <div className="animate-fade-up-delay-2 mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {score10 != null && scoreDisplay && (
              <MeterCard label={<T en="Expat fit" vi="Độ phù hợp với expat" />} tone="dark">
                <ScoreMeter score={score10} display={scoreDisplay} tone="dark" />
              </MeterCard>
            )}
            {nightlife && (
              <MeterCard label={<T en="Nightlife" vi="Cuộc sống về đêm" />} tone="dark">
                <LevelMeter level={nightlife} tone="dark" />
              </MeterCard>
            )}
            {furnishedPct != null && (
              <MeterCard label={<T en="Furnished" vi="Có nội thất" />} tone="dark">
                <PercentMeter percent={furnishedPct} tone="dark" />
              </MeterCard>
            )}
            {leaseMonths != null && (
              <MeterCard label={<T en="Lease" vi="Thời hạn thuê" />} tone="dark">
                <LeaseMeter months={leaseMonths} tone="dark" />
              </MeterCard>
            )}
          </div>
        )}

        <div className="animate-fade-up-delay-2 mt-9 flex flex-wrap gap-3">
          <CtaButton href={contactWithArea} variant="onDark">
            <T en="Get apartment matches" vi="Nhận gợi ý căn hộ" />
          </CtaButton>
          {WHATSAPP_URL && (
            <CtaButton href={WHATSAPP_URL} variant="onDarkSecondary">
              <T en="Chat on WhatsApp" vi="Nhắn qua WhatsApp" />
            </CtaButton>
          )}
        </div>
      </div>
    </section>
  );
}
