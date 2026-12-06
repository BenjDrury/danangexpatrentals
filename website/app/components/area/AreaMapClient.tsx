"use client";

import dynamic from "next/dynamic";
import type { AreaOutline, MapPin } from "./AreaMap";

const AreaMap = dynamic(() => import("./AreaMap").then((m) => ({ default: m.AreaMap })), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[280px] w-full items-center justify-center rounded-quieter bg-sand text-muted">
      Loading map…
    </div>
  ),
});

type AreaMapClientProps = {
  lat: number;
  lng: number;
  title: string;
  pins?: MapPin[];
  outline?: AreaOutline | null;
  neighbours?: AreaOutline[];
  overview?: boolean;
  className?: string;
};

export function AreaMapClient({ lat, lng, title, pins, outline, neighbours, overview, className = "" }: AreaMapClientProps) {
  return <AreaMap lat={lat} lng={lng} title={title} pins={pins} outline={outline} neighbours={neighbours} overview={overview} className={className} />;
}
