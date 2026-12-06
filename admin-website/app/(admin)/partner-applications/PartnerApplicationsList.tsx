"use client";

import { useMemo, useState } from "react";
import type { PartnerApplication } from "@/lib/data/partner-applications";
import { buildPartnerApplicationOutreach } from "@/lib/lead-outreach";
import { ExpandableRow } from "@/components/ExpandableRow";
import { SearchInput } from "@/components/SearchInput";
import { fullDate, timeAgo } from "@/lib/format";
import { ContactActions } from "../ContactActions";

function roleLabel(role: string | null): string {
  if (!role) return "—";
  const labels: Record<string, string> = {
    agent: "Agent",
    owner: "Owner",
    property_manager: "Property manager",
    other: "Other",
  };
  return labels[role] ?? role;
}

function facebookHref(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  if (/facebook\.com/i.test(v)) return `https://${v.replace(/^\/+/, "")}`;
  return `https://www.facebook.com/${v.replace(/^@/, "")}`;
}

export function PartnerApplicationsList({
  applications,
}: {
  applications: PartnerApplication[];
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter((a) =>
      [a.name, a.company_name, a.email, a.whatsapp, a.areas]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [applications, query]);

  if (applications.length === 0) {
    return (
      <p className="surface mt-8 px-5 py-10 text-center text-muted">
        No applications yet. Submissions from the partner form will appear here.
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <SearchInput value={query} onChange={setQuery} placeholder="Search by name, company, area…" />
      <ul className="space-y-2">
        {filtered.map((app) => {
          const outreach = buildPartnerApplicationOutreach(app);
          const fb = app.facebook_page ? facebookHref(app.facebook_page) : null;
          return (
            <ExpandableRow
              key={app.id}
              title={app.name}
              meta={[timeAgo(app.created_at), app.company_name?.trim(), app.role ? roleLabel(app.role) : null]
                .filter(Boolean)
                .join(" · ")}
              actions={
                <ContactActions
                  whatsapp={app.whatsapp}
                  email={app.email}
                  message={outreach.body}
                  emailSubject={outreach.subject}
                  emailHtml={outreach.html}
                />
              }
              details={[
                { label: "Received", value: fullDate(app.created_at) },
                { label: "WhatsApp", value: app.whatsapp?.trim() },
                { label: "Email", value: app.email?.trim() },
                { label: "Company", value: app.company_name?.trim() },
                { label: "Role", value: app.role ? roleLabel(app.role) : null },
                {
                  label: "Facebook page",
                  value: fb ? (
                    <a
                      href={fb}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-ocean underline-offset-2 hover:underline"
                    >
                      {app.facebook_page}
                    </a>
                  ) : null,
                },
                { label: "Areas", value: app.areas?.trim() },
                { label: "Inventory note", value: app.inventory_note?.trim() },
              ]}
            />
          );
        })}
      </ul>
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">No applications match “{query}”.</p>
      ) : (
        <p className="text-xs text-muted">
          {filtered.length} of {applications.length} application{applications.length === 1 ? "" : "s"}
        </p>
      )}
    </div>
  );
}
