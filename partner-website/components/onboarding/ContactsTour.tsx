"use client";

import { capture } from "@/lib/analytics";
import { Tour } from "./Tour";

const STEPS = (["people", "link", "follow", "private"] as const).map((s) => ({
  id: s,
  title: `contactsTour.${s}.title` as const,
  body: `contactsTour.${s}.body` as const,
}));

export function ContactsTour() {
  return (
    <Tour
      name="contacts"
      seenKey="ps_contacts_tour_seen_v1"
      openLabel="contactsTour.open"
      steps={STEPS}
      onComplete={() => capture("partner_contacts_tour_completed")}
    />
  );
}
