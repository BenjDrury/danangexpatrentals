"use client";

import { capture } from "@/lib/analytics";
import { VALIDITY_FEED_DAYS, VALIDITY_STALE_DAYS } from "@/lib/listing-validity";
import { ListingCycle } from "./ListingCycle";
import { Tour } from "./Tour";

const CYCLE_SEEN = "ps_tour_seen_v2";

const CYCLE_STEPS = (["live", "ask", "yes", "hidden", "post"] as const).map((scene) => ({
  title: `cycle.${scene}.title` as const,
  body: `cycle.${scene}.body` as const,
  vars: { days: scene === "hidden" ? VALIDITY_STALE_DAYS : VALIDITY_FEED_DAYS },
  visual: <ListingCycle scene={scene} />,
}));

const TIP_STEPS = (["more", "rank", "filters", "fresh"] as const).map((s) => ({
  title: `tour.${s}.title` as const,
  body: `tour.${s}.body` as const,
}));

/** First visit: how a listing lives here. The visit after that: how to get more clicks. */
export function WelcomeTour() {
  return (
    <>
      <Tour
        seenKey={CYCLE_SEEN}
        openLabel="tour.open"
        steps={CYCLE_STEPS}
        onComplete={() => capture("partner_cycle_tour_completed")}
      />
      <Tour
        seenKey="ps_tour_seen_v1"
        afterKey={CYCLE_SEEN}
        openLabel="tour.tips.open"
        steps={TIP_STEPS}
        onComplete={() => capture("partner_tour_completed")}
      />
    </>
  );
}
