"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";
import { ContactButtons } from "./ContactButtons";
import { LeadDetails } from "./LeadDetails";
import { OwnerLine } from "./PersonCard";

const RENTER = { whatsapp: "+84 900 000 000", email: "renter@example.com" };

/** Shows what a lead looks like until the first real one arrives. Its buttons do nothing. */
export function ExampleLead() {
  const { t } = useLocale();
  return (
    <div>
      <p className="mb-3 text-sm text-muted">{t("leads.exampleIntro")}</p>
      <article className="rounded-lg border-2 border-dashed border-amber bg-amber/5 p-4">
        <p className="mb-3 inline-flex rounded bg-amber px-2 py-1 text-xs font-bold text-charcoal">{t("leads.exampleBadge")}</p>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-charcoal">{RENTER.whatsapp}</h3>
            <p className="text-sm text-muted">{RENTER.email}</p>
          </div>
          <ContactButtons person={RENTER} prominent disabled />
        </div>
        <div className="mt-3 border-t border-line/70 pt-3">
          <p className="font-medium text-charcoal">{t("leads.exampleListing")}</p>
          <LeadDetails
            lead={{
              kind: "own",
              areaName: "My Khe",
              wanted: null,
              budget: "$500–700",
              moveDate: t("leads.exampleMove"),
              stay: t("leads.exampleStay"),
            }}
          />
          <OwnerLine
            example
            owners={[{ id: "example", name: t("leads.exampleOwner"), phone: null, whatsapp: "+84 900 000 001", email: null }]}
          />
        </div>
      </article>
    </div>
  );
}
