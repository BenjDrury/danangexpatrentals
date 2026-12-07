"use client";

import { useMemo, useState } from "react";
import type { PartnerCommunication } from "@/lib/data/partner-communications";
import type { PartnerApplication } from "@/lib/data/partner-applications";
import type { PartnerCompany } from "@/lib/data/partner-directory";
import { matchesContact } from "@/lib/partner-search";
import { ExpandableRow } from "@/components/ExpandableRow";
import { SearchInput } from "@/components/SearchInput";
import { ContactActions } from "../ContactActions";
import { CommHistory } from "./CommHistory";
import { CompanyInvite } from "./CompanyInvite";
import { PartnerApplicationsList } from "./PartnerApplicationsList";

const SHOWN = 30;
const RECENT = 10;

const lastDigits = (n: string | null | undefined) => (n ?? "").replace(/\D/g, "").slice(-9);

function CompanyRow({ company: c, comms }: { company: PartnerCompany; comms: PartnerCommunication[] }) {
  const person = c.people.find((p) => p.whatsapp || p.email);
  const whatsapp = c.whatsapp || c.phone || person?.whatsapp || person?.phone;
  const email = c.email || person?.email;
  const numbers = new Set(
    [c.phone, c.whatsapp, ...c.people.flatMap((p) => [p.phone, p.whatsapp])].map(lastDigits).filter(Boolean)
  );
  const history = comms.filter(
    (m) => m.estate_company_id === c.id || (!m.estate_company_id && numbers.has(lastDigits(m.phone)))
  );
  const url = c.pageUrl && /^https?:\/\//i.test(c.pageUrl) ? c.pageUrl : null;

  return (
    <ExpandableRow
      title={c.name}
      meta={[
        c.people.length ? `${c.people.length} login${c.people.length === 1 ? "" : "s"}` : "No login",
        whatsapp,
        email,
        history.length ? `${history.length} message${history.length === 1 ? "" : "s"}` : null,
      ]
        .filter(Boolean)
        .join(" · ")}
      actions={
        <ContactActions
          whatsapp={whatsapp}
          email={email}
          message=""
          logTo={{ companyId: c.id, phone: whatsapp, email, name: c.name }}
        />
      }
      footer={
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted">Communication</p>
            {history.length ? <CommHistory items={history} /> : <p className="text-sm text-muted">Nothing logged yet.</p>}
          </div>
          <CompanyInvite companyId={c.id} number={whatsapp ?? ""} />
        </div>
      }
      details={[
        { label: "WhatsApp", value: c.whatsapp },
        { label: "Phone", value: c.phone },
        { label: "Email", value: c.email },
        {
          label: "Page",
          value: url ? (
            <a href={url} target="_blank" rel="noopener noreferrer" className="break-all text-ocean hover:underline">
              {url}
            </a>
          ) : null,
        },
        { label: "Notes", value: c.notes },
        ...c.people.map((p, i) => ({
          label: `Login ${i + 1}`,
          value: [p.name, p.login, p.whatsapp, p.phone, p.email]
            .filter((v, n, all) => v && all.indexOf(v) === n)
            .join(" · "),
        })),
      ]}
    />
  );
}

export function PartnersSearch({
  companies,
  applications,
  comms,
}: {
  companies: PartnerCompany[];
  applications: PartnerApplication[];
  comms: PartnerCommunication[];
}) {
  const [query, setQuery] = useState("");

  const foundCompanies = useMemo(
    () =>
      companies.filter((c) =>
        matchesContact(
          query,
          [c.name, c.email, c.pageUrl, c.notes, ...c.people.flatMap((p) => [p.name, p.email, p.login])],
          [c.phone, c.whatsapp, ...c.people.flatMap((p) => [p.phone, p.whatsapp])]
        )
      ),
    [companies, query]
  );
  const foundApplications = useMemo(
    () =>
      applications.filter((a) =>
        matchesContact(query, [a.name, a.company_name, a.email, a.areas, a.facebook_page], [a.whatsapp])
      ),
    [applications, query]
  );

  return (
    <div className="mt-6 space-y-8">
      <SearchInput value={query} onChange={setQuery} placeholder="Search number, email, name, company, Facebook…" />

      {!query && comms.length ? (
        <section>
          <h2 className="mb-3 text-sm font-semibold text-charcoal">Recent communication</h2>
          <CommHistory items={comms.slice(0, RECENT)} showName />
        </section>
      ) : null}

      <section>
        <h2 className="text-sm font-semibold text-charcoal">Applications ({foundApplications.length})</h2>
        {foundApplications.length ? (
          <PartnerApplicationsList applications={foundApplications} />
        ) : (
          <p className="mt-2 text-sm text-muted">{query ? "No applications match." : "No applications yet."}</p>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold text-charcoal">Partners and realtors ({foundCompanies.length})</h2>
        {foundCompanies.length ? (
          <ul className="mt-3 space-y-2">
            {foundCompanies.slice(0, SHOWN).map((c) => (
              <CompanyRow key={c.id} company={c} comms={comms} />
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">No partners match.</p>
        )}
        {foundCompanies.length > SHOWN ? (
          <p className="mt-2 text-xs text-muted">
            Showing {SHOWN} of {foundCompanies.length}. Type to narrow down.
          </p>
        ) : null}
      </section>
    </div>
  );
}
