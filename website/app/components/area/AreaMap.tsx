"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";

export type MapPin = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  /** building = solid tag; street/area = approximate (dashed tag + dashed circle). */
  precision: "building" | "street" | "area";
  priceLabel: string;
  /** Short price for the tag, e.g. "$600". */
  priceShort: string;
  bedrooms: number | null;
  sizeSqm: number | null;
  propertyType: string | null;
  image: string | null;
  href: string;
};

export type AreaOutline = {
  id: string;
  name: string;
  color: string;
  geometry: unknown;
};

type AreaMapProps = {
  lat: number;
  lng: number;
  title: string;
  pins?: MapPin[];
  /** This area's outline and colour (drawn strong). Falls back to a circle when missing. */
  outline?: AreaOutline | null;
  /** Other areas, drawn lighter in their own colours with a name label. */
  neighbours?: AreaOutline[];
  /** City-wide view: no highlighted area, just pins and every area outline. */
  overview?: boolean;
  className?: string;
};

// Free vector tiles (OpenFreeMap), recoloured to the site palette.
const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const OCEAN = "#2f6f7e";
const RADIUS_M = { building: 0, street: 150, area: 600 } as const;
const TYPE_LABEL: Record<string, string> = { apartment: "Apartment", house: "House", villa: "Villa", serviced: "Serviced" };

function circlePolygon(lat: number, lng: number, radiusM: number, steps = 48): number[][] {
  const out: number[][] = [];
  const dLat = radiusM / 111320;
  const dLng = radiusM / (111320 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 2 * Math.PI;
    out.push([lng + dLng * Math.cos(t), lat + dLat * Math.sin(t)]);
  }
  return out;
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const isVi = () => typeof document !== "undefined" && document.documentElement.lang === "vi";

function bedLabel(n: number | null): string | null {
  if (n == null) return null;
  return n === 0 ? "Studio" : `${n} ${isVi() ? "PN" : "BR"}`;
}

function tagText(p: MapPin): string {
  return [p.priceShort, bedLabel(p.bedrooms), p.sizeSqm ? `${p.sizeSqm} m²` : null].filter(Boolean).join(" · ");
}

const TYPE_LABEL_VI: Record<string, string> = { apartment: "Căn hộ", house: "Nhà", villa: "Biệt thự", serviced: "Căn hộ dịch vụ" };

function cardHtml(p: MapPin): string {
  const vi = isVi();
  const meta = [
    bedLabel(p.bedrooms),
    p.sizeSqm ? `${p.sizeSqm} m²` : null,
    p.propertyType ? (vi ? TYPE_LABEL_VI : TYPE_LABEL)[p.propertyType] ?? p.propertyType : null,
  ].filter(Boolean) as string[];
  const approx =
    p.precision === "building"
      ? ""
      : `<div class="dn-card-approx">${
          vi
            ? `Vị trí ước chừng: đúng ${p.precision === "street" ? "tuyến đường" : "khu vực"}, không phải địa chỉ chính xác`
            : `Approximate location: right ${p.precision === "street" ? "street" : "area"}, not the exact address`
        }</div>`;
  return `
    <a class="dn-card" href="${esc(p.href)}">
      ${p.image ? `<div class="dn-card-img" style="background-image:url('${esc(p.image)}')"></div>` : ""}
      <div class="dn-card-body">
        <div class="dn-card-price">${esc(p.priceLabel)}</div>
        <div class="dn-card-title">${esc(p.title)}</div>
        ${meta.length ? `<div class="dn-card-meta">${meta.map((m) => `<span>${esc(m)}</span>`).join("")}</div>` : ""}
        ${approx}
        <div class="dn-card-cta">${vi ? "Xem tin đăng →" : "View listing →"}</div>
      </div>
    </a>`;
}

/** Recolour the stock light style: sand land, ocean water, palm parks, quiet labels. */
function applySiteColors(style: { layers: Array<Record<string, any>> }) {
  for (const l of style.layers) {
    const p = (l.paint ??= {});
    if (l.id === "background") p["background-color"] = "#faf8f5";
    else if (l.id === "water") p["fill-color"] = "#cfe0e3";
    else if (l.id === "park" || l.id === "landcover_wood") {
      p["fill-color"] = "#e8f0eb";
      p["fill-opacity"] = 0.9;
    } else if (l.id === "landuse_residential") p["fill-color"] = "#f1ebe2";
    else if (l.id === "building") p["fill-color"] = "#e2d6c6";
    else if (l.id.startsWith("highway_") && l.type === "line") {
      if (l.id.includes("casing")) p["line-color"] = "#e6e0d6";
      else p["line-color"] = "#ffffff";
    } else if (l.type === "symbol") {
      p["text-color"] = "#6b6a66";
      p["text-halo-color"] = "#faf8f5";
    }
  }
}

export function AreaMap({ lat, lng, title, pins = [], outline = null, neighbours = [], overview = false, className = "" }: AreaMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let cancelled = false;
    let map: import("maplibre-gl").Map | null = null;

    (async () => {
      try {
        const [maplibregl, style] = await Promise.all([
          import("maplibre-gl"),
          fetch(STYLE_URL).then((r) => r.json()),
        ]);
        if (cancelled || !containerRef.current) return;
        applySiteColors(style);

        const m = new maplibregl.Map({
          container: containerRef.current,
          style,
          center: [lng, lat],
          zoom: pins.length ? 12 : 12.5,
          cooperativeGestures: true,
          attributionControl: { compact: true },
        });
        map = m;
        m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

        m.on("load", () => {
          const valid = pins.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));

          // Neighbouring areas: lighter, each in its own colour, with a name label.
          const nb = neighbours.filter((n) => n.geometry);
          if (nb.length) {
            m.addSource("neighbours", {
              type: "geojson",
              data: {
                type: "FeatureCollection",
                features: nb.map((n) => ({
                  type: "Feature" as const,
                  properties: { name: n.name, color: n.color },
                  geometry: n.geometry as any,
                })),
              },
            });
            m.addLayer({ id: "nb-fill", type: "fill", source: "neighbours", paint: { "fill-color": ["get", "color"], "fill-opacity": 0.1 } });
            m.addLayer({
              id: "nb-line",
              type: "line",
              source: "neighbours",
              paint: { "line-color": ["get", "color"], "line-width": 1.5, "line-opacity": 0.7 },
            });
            m.addLayer({
              id: "nb-label",
              type: "symbol",
              source: "neighbours",
              layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": 11, "text-max-width": 8 },
              paint: { "text-color": ["get", "color"], "text-halo-color": "#faf8f5", "text-halo-width": 1.5 },
            });
          }

          if (!overview) {
          // This area: strong fill and a clear solid border in its colour (circle if no outline yet).
          const color = outline?.color ?? OCEAN;
          m.addSource("area", {
            type: "geojson",
            data: {
              type: "Feature",
              properties: {},
              geometry: (outline?.geometry as any) ?? { type: "Polygon", coordinates: [circlePolygon(lat, lng, 1000)] },
            },
          });
          m.addLayer({ id: "area-fill", type: "fill", source: "area", paint: { "fill-color": color, "fill-opacity": outline ? 0.16 : 0.06 } });
          m.addLayer({ id: "area-casing", type: "line", source: "area", paint: { "line-color": "#ffffff", "line-width": 6, "line-opacity": 0.9 } });
          m.addLayer({ id: "area-line", type: "line", source: "area", paint: { "line-color": color, "line-width": 3 } });

          }

          const fitOutline = () => {
            const pts: number[][] = [];
            const walk = (c: any) => (typeof c?.[0] === "number" ? pts.push(c as number[]) : c?.forEach?.(walk));
            walk((outline?.geometry as any)?.coordinates);
            for (const p of valid) pts.push([p.lng, p.lat]);
            if (pts.length < 2) return;
            const b = new maplibregl.LngLatBounds();
            for (const q of pts) b.extend(q as [number, number]);
            m.fitBounds(b, { padding: 50, maxZoom: 15, duration: 0 });
          };

          if (valid.length === 0) {
            if (outline) fitOutline();
            const dot = document.createElement("div");
            dot.className = "dn-dot";
            new maplibregl.Marker({ element: dot }).setLngLat([lng, lat]).addTo(m);
            new maplibregl.Popup({ closeButton: false, offset: 12, className: "dn-popup" }).setText(title).setLngLat([lng, lat]).addTo(m);
            return;
          }

          // Dashed circles showing how uncertain approximate positions are.
          m.addSource("rings", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features: valid
                .filter((p) => p.precision !== "building")
                .map((p) => ({
                  type: "Feature" as const,
                  properties: {},
                  geometry: { type: "Polygon" as const, coordinates: [circlePolygon(p.lat, p.lng, RADIUS_M[p.precision])] },
                })),
            },
          });
          m.addLayer({ id: "rings-fill", type: "fill", source: "rings", paint: { "fill-color": OCEAN, "fill-opacity": 0.1 } });
          m.addLayer({
            id: "rings-line",
            type: "line",
            source: "rings",
            paint: { "line-color": OCEAN, "line-width": 1.5, "line-dasharray": [2, 2] },
          });

          let openPopup: import("maplibre-gl").Popup | null = null;
          for (const p of valid) {
            const tag = document.createElement("button");
            tag.type = "button";
            tag.className = `dn-tag${p.precision === "building" ? "" : " dn-tag-approx"}`;
            tag.textContent = tagText(p);
            tag.setAttribute("aria-label", `${p.title}, ${tagText(p)}`);
            const popup = new maplibregl.Popup({ offset: 18, closeButton: false, maxWidth: "260px", className: "dn-popup" }).setHTML(cardHtml(p));
            tag.addEventListener("click", (ev) => {
              ev.stopPropagation();
              openPopup?.remove();
              openPopup = popup;
              popup.setLngLat([p.lng, p.lat]).addTo(m);
            });
            new maplibregl.Marker({ element: tag, anchor: "bottom" }).setLngLat([p.lng, p.lat]).addTo(m);
          }

          if (outline || valid.length > 1) fitOutline();
        });
      } catch {
        // Map failed to load: leave the container empty.
      }
    })();

    return () => {
      cancelled = true;
      map?.remove();
      map = null;
    };
  }, [lat, lng, title, pins, outline, neighbours, overview]);

  return <div ref={containerRef} className={className} style={{ height: "100%", minHeight: 220 }} aria-hidden />;
}
