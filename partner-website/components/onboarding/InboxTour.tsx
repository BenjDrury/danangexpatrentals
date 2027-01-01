"use client";

import { capture } from "@/lib/analytics";
import { InboxPreview } from "./InboxPreview";
import { Tour } from "./Tour";

const STEPS = (["chats", "reply", "suggest", "confirmed", "status", "more"] as const).map((s) => ({
  id: s,
  title: `inboxTour.${s}.title` as const,
  body: `inboxTour.${s}.body` as const,
  visual: <InboxPreview scene={s} />,
}));

/** First visit to Messages: what a realtor can do in a chat, shown with a made-up one. */
export function InboxTour() {
  return (
    <Tour
      name="inbox"
      seenKey="ps_inbox_tour_seen_v1"
      openLabel="inboxTour.open"
      steps={STEPS}
      onComplete={() => capture("partner_inbox_tour_completed")}
    />
  );
}
