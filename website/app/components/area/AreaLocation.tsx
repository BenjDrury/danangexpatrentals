import type { Apartment, Area } from "types";
import { T } from "@/components/T";
import { Section } from "@/app/components/sections";
import { apartmentPath, isEmpty } from "@/lib/area-utils";
import { AreaLocationDebug } from "./AreaLocationDebug";
import { AreaMapClient } from "./AreaMapClient";

type AreaLocationProps = { area: Area; apartments?: Apartment[]; allAreas?: Area[] };

/** One stable colour per area (by id order), site-palette friendly. */
const AREA_COLORS = ["#2f6f7e", "#c0663f", "#3f6b55", "#7a5c8c", "#c9962f", "#4f6b8c", "#b5566f", "#6b8e3d", "#8c6a4f", "#3d8f8a"];

export function AreaLocation({ area, apartments = [], allAreas = [] }: AreaLocationProps) {
  const sorted = [...allAreas].sort((a, b) => a.id.localeCompare(b.id));
  const colorOf = (id: string) => AREA_COLORS[Math.max(0, sorted.findIndex((a) => a.id === id)) % AREA_COLORS.length];
  const outline = area.boundary_geojson
    ? { id: area.id, name: area.name, color: colorOf(area.id), geometry: area.boundary_geojson }
    : null;
  const neighbours = sorted
    .filter((a) => a.id !== area.id && a.boundary_geojson)
    .map((a) => ({ id: a.id, name: a.name, color: colorOf(a.id), geometry: a.boundary_geojson }));
  const pins = apartments
    .filter((a) => a.lat != null && a.lng != null && a.location_precision)
    .map((a) => ({
      id: a.id,
      title: a.title,
      lat: a.lat as number,
      lng: a.lng as number,
      precision: a.location_precision as "building" | "street" | "area",
      priceLabel: a.price_display || (a.price_usd ? `~$${a.price_usd}/month` : "Price on request"),
      priceShort: a.price_usd ? `$${a.price_usd.toLocaleString("en-US")}` : "Ask",
      bedrooms: a.bedrooms ?? null,
      sizeSqm: a.size_sqm ?? null,
      propertyType: a.property_type ?? null,
      image: a.main_image || null,
      href: apartmentPath(a),
    }));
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
          <AreaMapClient
            lat={area.centroid_lat!}
            lng={area.centroid_lon!}
            title={area.name}
            pins={pins}
            outline={outline}
            neighbours={neighbours}
            className="h-full w-full"
          />
        </div>
      )}

      {pins.some((p) => p.precision !== "building") && (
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
