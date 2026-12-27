import type { Apartment, Area } from "types";
import { T } from "@/components/T";
import { Section } from "@/app/components/sections";
import { isEmpty } from "@/lib/area-utils";
import { AreaLocationDebug } from "./AreaLocationDebug";
import { AreaMapOnScroll } from "./AreaMapOnScroll";

type AreaLocationProps = { area: Area; apartments?: Apartment[] };

export function AreaLocation({ area, apartments = [] }: AreaLocationProps) {
  const hasApproximatePins = apartments.some(
    (a) => a.lat != null && a.lng != null && a.location_precision && a.location_precision !== "building"
  );
  const hasCentroid =
    area.centroid_lat != null &&
    area.centroid_lon != null &&
    Number.isFinite(area.centroid_lat) &&
    Number.isFinite(area.centroid_lon);

  const districts = !isEmpty(area.admin_districts_pre2025) ? area.admin_districts_pre2025 : null;

  if (!hasCentroid && !districts) return null;

  return (
    <Section bg="bg-foam" className="!py-12 sm:!py-16">
      <AreaLocationDebug
        areaName={area.name}
        hasCentroid={hasCentroid}
        lat={area.centroid_lat}
        lng={area.centroid_lon}
      />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ocean"><T en="Location" vi="Vị trí" /></p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl">
            <T en="On the map" vi="Trên bản đồ" />
          </h2>
        </div>
        {districts && <p className="text-sm text-muted">{districts}</p>}
      </div>

      {hasCentroid && (
        <div className="relative z-0 isolate mt-6 aspect-[21/9] min-h-[220px] w-full overflow-hidden rounded-2xl bg-sand">
          <AreaMapOnScroll areaId={area.id} lat={area.centroid_lat!} lng={area.centroid_lon!} title={area.name} />
        </div>
      )}

      {hasApproximatePins && (
        <p className="mt-3 text-xs text-muted">
          <T en="Dashed circles are approximate locations: right street or area, not the exact address." vi="Vòng tròn nét đứt là vị trí ước chừng: đúng tuyến đường hoặc khu vực, không phải địa chỉ chính xác." />
        </p>
      )}
      {/* Notes such as "estimate; proxy=…" are for us; the line above already says positions are approximate. */}
      {area.centroid_note && !area.centroid_note.includes("proxy=") && (
        <p className="mt-3 text-xs text-muted">{area.centroid_note}</p>
      )}
    </Section>
  );
}
