"use client";

import { capture } from "@/lib/analytics";
import { ListingCycle } from "./ListingCycle";
import { Tour } from "./Tour";

const STEPS = [
  { title: "tour.cycle.title", body: "tour.cycle.body", visual: <ListingCycle /> },
  ...(["more", "rank", "filters", "fresh"] as const).map((s) => ({
    title: `tour.${s}.title` as const,
    body: `tour.${s}.body` as const,
  })),
] as const;

export function WelcomeTour() {
  return (
    <Tour
      seenKey="ps_tour_seen_v2"
      openLabel="tour.open"
      steps={STEPS}
      onComplete={() => capture("partner_tour_completed")}
    />
  );
}
