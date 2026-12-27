"use client";

import { useEffect, useRef, useState } from "react";
import type { Apartment } from "types";
import { T } from "@/components/T";
import { fetchAreaOutlines, mapPins } from "@/lib/area-map";
import type { AreaOutline, MapPin } from "./AreaMap";
import { AreaMapClient } from "./AreaMapClient";

type Props = { areaId: string; lat: number; lng: number; title: string };
type MapData = { pins: MapPin[]; outline: AreaOutline | null; neighbours: AreaOutline[] };

/** The area map. Its homes, borders and map code download only when a visitor scrolls near it. */
export function AreaMapOnScroll({ areaId, lat, lng, title }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [data, setData] = useState<MapData | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), {
      rootMargin: "600px 0px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    const homes = fetch(`/api/apartments/search?${new URLSearchParams({ areaId, pins: "1" })}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((res: { apartments: Apartment[] }) => mapPins(res.apartments))
      .catch(() => [] as MapPin[]);
    Promise.all([homes, fetchAreaOutlines()]).then(([pins, outlines]) => {
      if (cancelled) return;
      setData({
        pins,
        outline: outlines.find((o) => o.id === areaId) ?? null,
        neighbours: outlines.filter((o) => o.id !== areaId),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [near, areaId]);

  return (
    <div ref={ref} className="h-full w-full">
      {data ? (
        <AreaMapClient lat={lat} lng={lng} title={title} {...data} className="h-full w-full" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-muted">
          <T en="Loading map…" vi="Đang tải bản đồ…" />
        </div>
      )}
    </div>
  );
}
