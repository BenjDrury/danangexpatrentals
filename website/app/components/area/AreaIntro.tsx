import Link from "@/components/Link";
import { T } from "@/components/T";
import type { Area } from "types";
import { Section } from "@/app/components/sections";
import { AREA_ABOUT } from "@/app/lib/area-about";
import { browseLink, searchPlace } from "@/lib/apartment-search-params";
import { areaDisplayName } from "@/lib/area-utils";

type AreaIntroProps = { area: Area };

/** What the area is like, in our own words, plus links to homes and guides. */
export function AreaIntro({ area }: AreaIntroProps) {
  const label = areaDisplayName(area);
  const place = searchPlace(area.id);
  const about = AREA_ABOUT[area.id] ?? [];
  if (about.length === 0) return null;

  return (
    <Section bg="bg-foam" className="!py-12 sm:!py-16">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
          <T en={`What it’s like to live in ${place.en}`} vi={`Sống ở ${place.vi} thế nào`} />
        </h2>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-muted sm:text-lg">
          {about.map((p) => (
            <p key={p.en}>
              <T en={p.en} vi={p.vi} />
            </p>
          ))}
        </div>

        <nav
          aria-label="Related pages / Trang liên quan"
          className="mt-10 flex flex-wrap gap-x-5 gap-y-3 border-t border-line pt-6 text-sm font-semibold"
        >
          <Link href={browseLink({ areaId: area.id }, [area])} className="text-ocean transition hover:text-ocean-deep">
            <T en="Browse apartments →" vi="Xem căn hộ →" />
          </Link>
          <Link
            href="/moving-guide/neighbourhoods"
            className="text-ocean transition hover:text-ocean-deep"
          >
            <T en="Compare the areas of Da Nang →" vi="So sánh các khu ở Đà Nẵng →" />
          </Link>
          {(area.id === "DN-A" || area.id === "DN-B") && (
            <Link href="/moving-guide/neighbourhoods#an-thuong-vs-son-tra" className="text-ocean transition hover:text-ocean-deep">
              <T en="An Thuong vs Son Tra →" vi="An Thượng hay Sơn Trà? →" />
            </Link>
          )}
          <Link
            href="/moving-guide/cost-of-living"
            className="text-ocean transition hover:text-ocean-deep"
          >
            <T en="Cost of living →" vi="Chi phí sinh hoạt →" />
          </Link>
          <Link
            href={`/contact?areaId=${encodeURIComponent(area.id)}&preferred_area=${encodeURIComponent(label)}`}
            className="text-ocean transition hover:text-ocean-deep"
          >
            <T en="Get matched here →" vi="Nhờ chúng tôi tìm nhà ở khu này →" />
          </Link>
        </nav>
      </div>
    </Section>
  );
}
