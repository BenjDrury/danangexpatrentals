"use client";

import { Section } from "@/components/ui";
import type { PartnerLead } from "@/lib/data/leads";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { byPerson } from "@/lib/leads-by-person";
import { useAlertClick } from "@/lib/use-alert-click";
import { ExampleLead } from "../leads/ExampleLead";
import { PersonCard } from "../leads/PersonCard";

/** Renters who asked about the company's homes and are not in a chat, mostly because they left a number and no email. */
export function OutsideChat({ leads, senderName, readOnly, example }: { leads: PartnerLead[]; senderName: string | null; readOnly: boolean; example: boolean }) {
  const { t } = useLocale();
  useAlertClick();
  const people = byPerson(leads.filter((l) => l.kind === "own" && !l.closed)).filter((requests) => !requests.some((r) => r.inChat) || requests.some((r) => r.contact));
  if (!people.length) return example ? <ExampleLead /> : null;
  return (
    <Section title={t("leads.outsideTitle")} description={t("leads.outsideHint")}>
      <ul className="space-y-3">
        {people.map((requests) => (
          <li key={requests[0].personId}>
            <PersonCard requests={requests} senderName={senderName} readOnly={readOnly} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
