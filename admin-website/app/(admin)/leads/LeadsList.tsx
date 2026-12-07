"use client";

import { useMemo, useState } from "react";
import type { Lead } from "@/lib/data/leads";
import {
  buildLeadOutreach,
  type OutreachApartment,
  type OutreachArea,
} from "@/lib/lead-outreach";
import { ExpandableRow } from "@/components/ExpandableRow";
import { SearchInput } from "@/components/SearchInput";
import { fullDate, timeAgo } from "@/lib/format";
import Link from "next/link";
import { ContactActions } from "../ContactActions";

export function LeadsList({
  leads,
  apartments,
  areas,
}: {
  leads: Lead[];
  apartments: OutreachApartment[];
  areas: OutreachArea[];
}) {
  const [query, setQuery] = useState("");
  const areasById = useMemo(() => new Map(areas.map((a) => [a.id, a.name])), [areas]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter((l) =>
      [l.email, l.whatsapp, l.preferred_area, l.budget_range, l.source]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [leads, query]);

  if (leads.length === 0) {
    return (
      <p className="surface mt-8 px-5 py-10 text-center text-muted">
        No leads yet. Contact form submissions will appear here.
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <SearchInput value={query} onChange={setQuery} placeholder="Search by email, phone, area…" />
      <ul className="space-y-2">
        {filtered.map((lead) => {
          const outreach = buildLeadOutreach(lead, apartments, areas);
          const listing = lead.apartment_id
            ? apartments.find((a) => a.id === lead.apartment_id)
            : null;
          const areaLabel =
            lead.preferred_area?.trim() ||
            (lead.area_id ? areasById.get(lead.area_id) : null) ||
            null;
          const summary = [
            listing ? listing.title : lead.apartment_id ? "Specific listing" : "General search",
            areaLabel,
            lead.budget_range?.trim(),
          ]
            .filter(Boolean)
            .join(" · ");

          return (
            <ExpandableRow
              key={lead.id}
              title={lead.email || lead.whatsapp || "Lead"}
              meta={`${timeAgo(lead.created_at)} · ${summary}`}
              actions={
                <div className="flex items-center gap-3">
                <Link
                  href={`/leads/${lead.id}`}
                  className="text-sm font-medium text-ocean hover:underline"
                >
                  Open
                </Link>
                <ContactActions
                  whatsapp={lead.whatsapp}
                  email={lead.email}
                  message={outreach.body}
                  emailSubject={outreach.subject}
                  emailHtml={outreach.html}
                  aiLeadId={lead.id}
                  logTo={{ leadId: lead.id }}
                />
                </div>
              }
              details={[
                { label: "Received", value: fullDate(lead.created_at) },
                { label: "Email", value: lead.email?.trim() },
                { label: "Prefers", value: lead.preferred_contact?.trim() },
                { label: "WhatsApp", value: lead.whatsapp?.trim() },
                { label: "Zalo", value: lead.zalo?.trim() },
                { label: "Budget", value: lead.budget_range?.trim() },
                { label: "Move date", value: lead.move_date?.trim() },
                { label: "Stay", value: lead.length_of_stay?.trim() },
                { label: "Area", value: areaLabel },
                { label: "Source", value: lead.source?.trim() },
              ]}
            />
          );
        })}
      </ul>
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">No leads match “{query}”.</p>
      ) : (
        <p className="text-xs text-muted">
          {filtered.length} of {leads.length} lead{leads.length === 1 ? "" : "s"}
        </p>
      )}
    </div>
  );
}
