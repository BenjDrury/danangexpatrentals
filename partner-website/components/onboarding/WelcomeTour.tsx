"use client";

import { useEffect, useState } from "react";
import { saveEmailSettings } from "@/app/(studio)/email-settings-actions";
import { EmailSwitches } from "@/components/EmailSettingsCard";
import { inputClass } from "@/components/ui";
import { capture } from "@/lib/analytics";
import type { EmailSettings } from "@/lib/email-settings";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { VALIDITY_FEED_DAYS, VALIDITY_STALE_DAYS } from "@/lib/listing-validity";
import { ClickTips } from "./ClickTips";
import { ListingCycle } from "./ListingCycle";
import { Tour } from "./Tour";

const CYCLE_SEEN = "ps_tour_seen_v3";

const CYCLE_STEPS = (["live", "ask", "yes", "hidden", "post"] as const).map((scene) => ({
  title: `cycle.${scene}.title` as const,
  body: `cycle.${scene}.body` as const,
  vars: { days: scene === "hidden" ? VALIDITY_STALE_DAYS : VALIDITY_FEED_DAYS },
  visual: <ListingCycle scene={scene} />,
}));

const TIP_STEPS = (["more", "rank", "filters", "fresh"] as const).map((s) => ({
  title: `tour.${s}.title` as const,
  body: `tour.${s}.body` as const,
  visual: <ClickTips scene={s} />,
}));

/**
 * First visit: how a listing lives here, then which emails they want. The visit after that: how to get
 * more clicks. `emails` is null when the viewer cannot change them (an admin looking at a company).
 */
export function WelcomeTour({ emails }: { emails: EmailSettings | null }) {
  const { t, locale } = useLocale();
  const [choice, setChoice] = useState(emails);

  // First time: reminders are suggested on, and only saved once they press the button.
  useEffect(() => {
    try {
      if (window.localStorage.getItem(CYCLE_SEEN)) return;
    } catch {
      return;
    }
    setChoice((c) => (c && c.tasks !== null ? { ...c, tasks: true } : c));
  }, []);

  const emailStep = choice
    ? [
        {
          title: "tour.emails.title" as const,
          body: "tour.emails.body" as const,
          nextLabel: "tour.emails.save" as const,
          askOnSkip: true,
          onNext: async () => (await saveEmailSettings(choice, locale, "tour")).error,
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
            </div>
          ),
        },
      ]
    : [];

  return (
    <>
      <Tour
        seenKey={CYCLE_SEEN}
        openLabel="tour.open"
        steps={[...CYCLE_STEPS, ...emailStep]}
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
