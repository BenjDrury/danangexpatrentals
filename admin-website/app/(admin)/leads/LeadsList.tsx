"use client";

import { useMemo, useState } from "react";
import type { Lead } from "@/lib/data/leads";
import { groupLeads, type Customer } from "@/lib/data/customers";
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
  const customers = useMemo(() => groupLeads(leads), [leads]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      c.requests
        .flatMap((l) => [l.email, l.whatsapp, l.zalo, l.preferred_area, l.budget_range, l.source])
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [customers, query]);

  if (leads.length === 0) {
    return (
      <p className="surface mt-8 px-5 py-10 text-center text-muted">
        No leads yet. Contact form submissions will appear here.
      </p>
    );
  }

  const describe = (lead: Lead) => {
    const listing = lead.apartment_id ? apartments.find((a) => a.id === lead.apartment_id) : null;
    const areaLabel =
      lead.preferred_area?.trim() || (lead.area_id ? areasById.get(lead.area_id) : null) || null;
    const summary = [
      listing ? listing.title : lead.apartment_id ? "Specific listing" : "General search",
      areaLabel,
      lead.budget_range?.trim(),
      lead.move_date?.trim() && `move-in ${lead.move_date.trim()}`,
      lead.length_of_stay?.trim() && `stay ${lead.length_of_stay.trim()}`,
    ]
      .filter(Boolean)
      .join(" · ");
    return { summary };
  };

  const row = (c: Customer) => {
    const lead = c.requests[0];
    const outreach = buildLeadOutreach(lead, apartments, areas);
    const n = c.requests.length;
    return (
      <ExpandableRow
        key={c.id}
        title={
          <>
            {c.email || c.whatsapp || "Lead"}
            {n > 1 ? (
              <span className="ml-2 rounded-full bg-ocean/10 px-2 py-0.5 text-xs font-medium text-ocean">
                {n} requests
              </span>
            ) : null}
          </>
        }
        meta={`${timeAgo(c.lastAt)} · ${describe(lead).summary}`}
        actions={
          <div className="flex items-center gap-3">
            <Link href={`/leads/${c.id}`} className="text-sm font-medium text-ocean hover:underline">
              Open
            </Link>
            <ContactActions
              whatsapp={c.whatsapp}
              email={c.email}
              message={outreach.body}
              emailSubject={outreach.subject}
              emailHtml={outreach.html}
              aiLeadId={lead.id}
              logTo={{ leadId: lead.id }}
            />
          </div>
        }
        details={[
          { label: "Email", value: c.email },
          { label: "WhatsApp", value: c.whatsapp },
          { label: "Zalo", value: c.zalo },
          { label: "Prefers", value: lead.preferred_contact?.trim() },
          { label: "First request", value: n > 1 ? fullDate(c.firstAt) : null },
          ...c.requests.map((r, i) => ({
            label: n > 1 ? `Request ${n - i} · ${fullDate(r.created_at)}` : `Received · ${fullDate(r.created_at)}`,
            value: `${describe(r).summary}${r.source && r.source !== "website" ? ` (${r.source})` : ""}`,
          })),
        ]}
      />
    );
  };

  return (
    <div className="mt-6 space-y-4">
      <SearchInput value={query} onChange={setQuery} placeholder="Search by email, phone, area…" />
      <ul className="space-y-2">{filtered.map(row)}</ul>
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">No leads match “{query}”.</p>
      ) : (
        <p className="text-xs text-muted">
          {filtered.length} of {customers.length} customer{customers.length === 1 ? "" : "s"} · {leads.length} request
          {leads.length === 1 ? "" : "s"}
        </p>
      )}
    </div>
  );
}
