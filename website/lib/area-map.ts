import type { Apartment, Area } from "types";
import type { AreaOutline, MapPin } from "@/app/components/area/AreaMap";
import { apartmentPath } from "@/lib/area-utils";

/** One stable colour per area (by id order), site-palette friendly. */
const AREA_COLORS = ["#2f6f7e", "#c0663f", "#3f6b55", "#7a5c8c", "#c9962f", "#4f6b8c", "#b5566f", "#6b8e3d", "#8c6a4f", "#3d8f8a"];

/** Five decimals is about a metre: finer than any area border, and much less to download. */
function roundCoordinates(value: unknown): unknown {
  if (typeof value === "number") return Math.round(value * 1e5) / 1e5;
  return Array.isArray(value) ? value.map(roundCoordinates) : value;
}

/** Every area with a border, ready for the map. */
export function areaOutlines(areas: Area[]): AreaOutline[] {
  return [...areas]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((a, i) => ({ area: a, color: AREA_COLORS[i % AREA_COLORS.length] }))
    .filter(({ area }) => area.boundary_geojson)
    .map(({ area, color }) => {
      const geometry = area.boundary_geojson as { coordinates?: unknown };
      return { id: area.id, name: area.name, color, geometry: { ...geometry, coordinates: roundCoordinates(geometry.coordinates) } };
    });
}

/** Homes with a known location, as map pins. */
export function mapPins(apartments: Apartment[]): MapPin[] {
  return apartments
    .filter((a) => a.lat != null && a.lng != null && a.location_precision)
    .map((a) => ({
      id: a.id,
      title: a.title,
      lat: a.lat as number,
      lng: a.lng as number,
      precision: a.location_precision as MapPin["precision"],
      priceLabel: a.price_display || (a.price_usd ? `~$${a.price_usd}/month` : "Price on request"),
      priceShort: a.price_usd ? `$${a.price_usd.toLocaleString("en-US")}` : "Ask",
      bedrooms: a.bedrooms ?? null,
      sizeSqm: a.size_sqm ?? null,
      propertyType: a.property_type ?? null,
      image: a.main_image || null,
      href: apartmentPath(a),
    }));
}

let outlines: Promise<AreaOutline[]> | null = null;

/** Area borders for a map in the browser, downloaded once and only when a map is shown. */
export function fetchAreaOutlines(): Promise<AreaOutline[]> {
  outlines ??= fetch("/api/areas/outlines")
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((res: { outlines: AreaOutline[] }) => res.outlines)
    .catch(() => {
      outlines = null; // try again next time
      return [];
    });
  return outlines;
}
