"use client";

import { capture } from "@/lib/analytics";
import { ProfilePreview } from "./ProfilePreview";
import { Tour } from "./Tour";

const SCENES = ["photo", "name", "contact"] as const;

/** First visit to the company profile: what each part changes for renters, shown with their own name and picture. */
export function ProfileTour({ name, photo }: { name: string; photo: string | null }) {
  return (
    <Tour
      name="company_profile"
      seenKey="ps_profile_tour_seen_v1"
      openLabel="profileTour.open"
      steps={SCENES.map((s) => ({
        id: s,
        title: `profileTour.${s}.title` as const,
        body: `profileTour.${s}.body` as const,
        visual: <ProfilePreview scene={s} name={name} photo={photo} />,
      }))}
      onComplete={() => capture("partner_profile_tour_completed")}
    />
  );
}
