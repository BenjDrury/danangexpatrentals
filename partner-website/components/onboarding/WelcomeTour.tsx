"use client";

import { useState } from "react";
import { saveEmailSettings } from "@/app/(studio)/email-settings-actions";
import { EmailSwitches } from "@/components/EmailSettingsCard";
import { inputClass } from "@/components/ui";
import { capture } from "@/lib/analytics";
import { rememberOff } from "@/lib/email-ask";
import type { EmailSettings } from "@/lib/email-settings";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { VALIDITY_FEED_DAYS, VALIDITY_STALE_DAYS } from "@/lib/listing-validity";
import { ClickTips } from "./ClickTips";
import { ListingCycle } from "./ListingCycle";
import { Tour } from "./Tour";

const CYCLE_SEEN = "ps_tour_seen_v3";

const CYCLE_STEPS = (["live", "ask", "yes", "hidden", "post"] as const).map((scene) => ({
  id: scene,
  title: `cycle.${scene}.title` as const,
  body: `cycle.${scene}.body` as const,
  vars: { days: scene === "hidden" ? VALIDITY_STALE_DAYS : VALIDITY_FEED_DAYS },
  visual: <ListingCycle scene={scene} />,
}));

const PREVIEW_EMAILS: EmailSettings = { email: "", own: true, similar: true, tasks: true, onlyFitting: false };

const TIP_STEPS = (["more", "rank", "filters", "fresh"] as const).map((s) => ({
  id: s,
  title: `tour.${s}.title` as const,
  body: `tour.${s}.body` as const,
  visual: <ClickTips scene={s} />,
}));

/**
 * First visit: how a listing lives here, then which emails they want. The visit after that: how to get
 * more clicks. `emails` is null for admins: they see the email step as partners do, but nothing is saved.
 */
export function WelcomeTour({ emails }: { emails: EmailSettings | null }) {
  const { t, locale } = useLocale();
  const preview = !emails;
  const [choice, setChoice] = useState(emails ?? PREVIEW_EMAILS);

  const emailStep = {
    id: "emails",
    title: "tour.emails.title" as const,
    body: "tour.emails.body" as const,
    ...(preview
      ? {}
      : {
          nextLabel: "tour.emails.save" as const,
          askOnSkip: true,
          onNext: async () => {
            const { error } = await saveEmailSettings(choice, locale, "tour");
            if (!error) rememberOff(choice);
            return error;
          },
        }),
    content: (
      <div className="space-y-3">
        <EmailSwitches value={choice} onChange={setChoice} />
        <label className="block text-sm font-medium text-charcoal">
          {t("emails.address")}
          <input
            type="email"
            autoComplete="email"
            className={inputClass}
            value={choice.email}
            onChange={(e) => setChoice({ ...choice, email: e.target.value })}
            placeholder="name@example.com"
          />
        </label>
        {preview ? <p className="text-xs font-semibold text-admin-deep">{t("tour.emails.preview")}</p> : null}
      </div>
    ),
  };

  return (
    <>
      <Tour
        name="listing_cycle"
        seenKey={CYCLE_SEEN}
        openLabel="tour.open"
        steps={[...CYCLE_STEPS, emailStep]}
        onComplete={() => capture("partner_cycle_tour_completed")}
      />
      <Tour
        name="click_tips"
        seenKey="ps_tour_seen_v1"
        afterKey={CYCLE_SEEN}
        openLabel="tour.tips.open"
        steps={TIP_STEPS}
        onComplete={() => capture("partner_tour_completed")}
      />
    </>
  );
}
