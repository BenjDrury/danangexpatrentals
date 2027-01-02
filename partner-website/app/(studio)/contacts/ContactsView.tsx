"use client";

import { useState } from "react";
import Link from "next/link";
import type { Apartment } from "types";
import { ContactForm } from "./ContactForm";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { inputClass } from "@/components/ui";
import { CONTACT_KINDS, CONTACT_KIND_LABEL, type ContactKind } from "@/lib/contact-kind";
import { matchesContact } from "@/lib/contact-search";
import { DEAL_ROLE_LABEL, type DealRole } from "@/lib/deal-role";
import { LeadStatusTag } from "@/components/LeadStatusSelect";
import { LEAD_STATUSES, LEAD_STATUS_LABEL, type LeadStatus } from "@/lib/lead-status";
import { ContactsTour } from "@/components/onboarding/ContactsTour";

type Contact = {
  id: string;
  name: string;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  notes?: string | null;
  kind: ContactKind | null;
  lead_status: LeadStatus;
  chat_id: string | null;
};

type DealRow = {
  contact_id: string | null;
  apartment_id: string | null;
  notes: string | null;
  stage: string;
  role: DealRole;
};

type Props = {
  contacts: Contact[];
  listings: Pick<Apartment, "id" | "title">[];
  dealsByContact: Record<string, DealRow>;
  listingTitle: Record<string, string>;
  linkedTitles: Record<string, string>;
};

type Filter = "all" | ContactKind | "untagged";

export function ContactsView({
  contacts,
  listings,
  dealsByContact,
  listingTitle,
  linkedTitles,
}: Props) {
  const { t } = useLocale();
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [status, setStatus] = useState<LeadStatus | "all">("all");
  const [query, setQuery] = useState("");

  // Counts follow the search, so each tab says what it would show.
  const found = contacts.filter((c) => matchesContact(c, linkedTitles[c.id], query));
  const inFilter = (c: Contact, f: Filter) =>
    f === "all" || (f === "untagged" ? !c.kind : c.kind === f);
  const inStatus = (c: Contact, s: LeadStatus | "all") => s === "all" || c.lead_status === s;
  const leads = found.filter((c) => c.kind === "renter");
  // A status nobody has any more must not keep the list empty.
  const byStatus = filter === "renter" && (status === "all" || contacts.some((c) => c.kind === "renter" && c.lead_status === status)) ? status : "all";
  const shown = found.filter((c) => inFilter(c, filter) && inStatus(c, byStatus));
  const filters: Filter[] = ["all", ...CONTACT_KINDS];
  if (filter === "untagged" || contacts.some((c) => !c.kind)) filters.push("untagged");
  const filterLabel = (f: Filter) =>
    f === "all"
      ? t("contacts.filter.all")
      : f === "untagged"
        ? t("contacts.filter.untagged")
        : t(CONTACT_KIND_LABEL[f]);

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-charcoal">{t("contacts.title")}</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">{t("contacts.subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ContactsTour />
          {!adding && (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="rounded-md bg-ocean px-3.5 py-2 text-sm max-lg:min-h-11 font-semibold text-white transition hover:bg-ocean-deep"
            >
              {t("contacts.add")}
            </button>
          )}
        </div>
      </div>

      {adding && (
        <ContactForm
          listings={listings}
          defaultKind={filter === "owner" ? "owner" : "renter"}
          onCancel={() => setAdding(false)}
        />
      )}

      {contacts.length > 0 && (
        <div className="space-y-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("contacts.search")}
            aria-label={t("contacts.search")}
            className={inputClass}
          />
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition max-lg:min-h-10 ${
                  filter === f
                    ? "border-ocean bg-ocean text-white"
                    : "border-line bg-white text-charcoal hover:border-ocean/40"
                }`}
              >
                {filterLabel(f)} · {found.filter((c) => inFilter(c, f)).length}
              </button>
            ))}
          </div>
          {filter === "renter" && contacts.some((c) => c.kind === "renter") ? (
            <div className="flex flex-wrap gap-x-4 gap-y-1" role="group" aria-label={t("leadStatus.label")}>
              {(["all", ...LEAD_STATUSES] as const)
                .filter((s) => s === "all" || contacts.some((c) => c.kind === "renter" && c.lead_status === s))
                .map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={byStatus === s}
                    onClick={() => setStatus(s)}
                    className={`min-h-9 text-sm max-lg:min-h-11 font-medium transition ${byStatus === s ? "text-ocean underline underline-offset-4" : "text-muted hover:text-charcoal"}`}
                  >
                    {s === "all" ? t("contacts.filter.all") : t(LEAD_STATUS_LABEL[s])} · {leads.filter((c) => inStatus(c, s)).length}
                  </button>
                ))}
            </div>
          ) : null}
        </div>
      )}

      {contacts.length === 0 ? (
        <div className="rounded-soft border border-dashed border-line bg-white/50 px-6 py-12 text-center">
          <p className="text-muted">{t("contacts.empty")}</p>
          {!adding && (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="mt-4 inline-block text-sm font-semibold text-ocean"
            >
              {t("contacts.add")} →
            </button>
          )}
        </div>
      ) : shown.length === 0 ? (
        <p className="rounded-soft border border-dashed border-line bg-white/50 px-6 py-10 text-center text-muted">
          {t("contacts.noMatch")}
        </p>
      ) : (
        <ul className="divide-y divide-line/80 border-y border-line/80">
          {shown.map((c) => {
            const deal = dealsByContact[c.id];
            return (
              <li key={c.id}>
                <Link
                  href={`/contacts/${c.id}`}
                  className="group block py-5 transition hover:bg-foam/40"
                >
                  <p className="font-display text-lg font-semibold text-charcoal group-hover:text-ocean">
                    {c.name}
                    {c.kind && (
                      <span
                        className={`ml-2 inline-block rounded-full px-2.5 py-0.5 align-middle font-sans text-xs font-semibold ${
                          c.kind === "owner" ? "bg-palm-soft text-palm" : "bg-sand text-charcoal"
                        }`}
                      >
                        {t(CONTACT_KIND_LABEL[c.kind])}
                      </span>
                    )}
                    {c.kind === "renter" ? (
                      <span className="ml-1.5 align-middle">
                        <LeadStatusTag status={c.lead_status} />
                      </span>
                    ) : null}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                    {c.chat_id && !c.phone && !c.whatsapp && !c.email ? <span>{t("contacts.viaChat")}</span> : null}
                    {c.phone && <span>{c.phone}</span>}
                    {c.whatsapp && <span>WA {c.whatsapp}</span>}
                    {c.email && <span>{c.email}</span>}
                  </div>
                  {c.notes && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted">{c.notes}</p>
                  )}
                  {deal && (
                    <p className="mt-2 text-sm text-ocean">
                      {deal.apartment_id ? `${t(DEAL_ROLE_LABEL[deal.role])}: ` : ""}
                      {deal.apartment_id
                        ? listingTitle[deal.apartment_id] ?? t("contacts.linkedListing")
                        : t("contacts.inquiry")}
                      {deal.notes ? ` · ${deal.notes}` : ""}
                    </p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
