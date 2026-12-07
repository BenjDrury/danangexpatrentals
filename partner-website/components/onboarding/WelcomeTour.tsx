"use client";

import { capture } from "@/lib/analytics";
import { Tour } from "./Tour";

const STEPS = (["more", "rank", "filters", "fresh"] as const).map((s) => ({
  title: `tour.${s}.title` as const,
  body: `tour.${s}.body` as const,
}));

export function WelcomeTour() {
  return (
    <Tour
      seenKey="ps_tour_seen_v1"
      openLabel="tour.open"
      steps={STEPS}
      onComplete={() => capture("partner_tour_completed")}
    />
  );
}
