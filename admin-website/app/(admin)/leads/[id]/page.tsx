import Link from "next/link";
import { notFound } from "next/navigation";
import { getAreaNames, getLeads, getOutreachApartments } from "@/lib/data";
import { customerOf } from "@/lib/data/customers";
import {
  getLeadById,
  getLeadCommunications,
  getListingRealtor,
  type LeadCommunication,
} from "@/lib/data/lead-communications";
import type { Lead } from "@/lib/data/leads";
import { buildLeadOutreach } from "@/lib/lead-outreach";
import { fullDate } from "@/lib/format";
import { ContactActions } from "../../ContactActions";
import { LogCommForm } from "./LogCommForm";

const CHANNEL: Record<string, string> = {
  email: "Email",
  whatsapp: "WhatsApp",
  zalo: "Zalo",
  phone: "Phone",
  note: "Note",
};

function Entry({ c, listingTitle }: { c: LeadCommunication; listingTitle?: string }) {
  const dir =
    c.direction === "outbound" ? "We sent" : c.direction === "inbound" ? "We received" : "Internal";
  return (
    <li className="surface px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
        <span className="font-medium text-charcoal">{CHANNEL[c.channel]}</span>
        <span>· {dir}</span>
        {c.counterparty === "realtor" ? <span>· {c.realtor_name || "Realtor"}</span> : null}
        {listingTitle ? <span>· {listingTitle}</span> : null}
        <span className="ml-auto">{fullDate(c.created_at)}</span>
      </div>
      {c.subject ? <div className="mt-1 text-sm font-medium text-charcoal">{c.subject}</div> : null}
      <p className="mt-1 whitespace-pre-wrap text-sm text-charcoal">{c.body}</p>
    </li>
  );
}

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [opened, allLeads] = await Promise.all([getLeadById(id), getLeads()]);
  if (!opened) notFound();
  // Everything from the same email / phone is one customer; show all their requests together.
  const customer = customerOf(allLeads, id);
  const requests = customer?.requests ?? [opened];
  // The newest request is the one we reply to; older ones stay listed below.
  const lead = requests[0];
  const contact = { email: customer?.email ?? lead.email, whatsapp: customer?.whatsapp ?? lead.whatsapp, zalo: customer?.zalo ?? lead.zalo };

  const [apartments, areas, comms, listingRealtor] = await Promise.all([
    getOutreachApartments(),
    getAreaNames(),
    getLeadCommunications(requests.map((r) => r.id)),
    lead.apartment_id ? getListingRealtor(lead.apartment_id) : Promise.resolve(null),
  ]);

  const outreach = buildLeadOutreach(lead, apartments, areas);
  const titles = new Map(apartments.map((a) => [a.id, a.title]));
  const leadComms = comms.items.filter((c) => c.counterparty === "lead");
  const realtorComms = comms.items.filter((c) => c.counterparty === "realtor");

  const details: [string, string | null | undefined][] = [
    ["Email", contact.email],
    ["WhatsApp", contact.whatsapp],
    ["Zalo", contact.zalo],
    ["Prefers", lead.preferred_contact],
    ["First request", fullDate(requests[requests.length - 1].created_at)],
    ["Requests", String(requests.length)],
  ];
  const requestDetails = (r: Lead): [string, string | null | undefined][] => [
    ["Listing", r.apartment_id ? titles.get(r.apartment_id) ?? "Specific listing" : "General search"],
    ["Area", r.preferred_area || areas.find((a) => a.id === r.area_id)?.name],
    ["Budget", r.budget_range],
    ["Move date", r.move_date],
    ["Stay", r.length_of_stay],
    ["Source", r.source],
    ["Their notes", r.notes],
  ];

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <Link href="/leads" className="text-sm text-muted hover:text-ocean">← All leads</Link>
        <div className="mt-2 flex items-center justify-between gap-3">
          <h1 className="page-title">{contact.email || contact.whatsapp || "Lead"}</h1>
          <ContactActions
            whatsapp={contact.whatsapp}
            email={contact.email}
            message={outreach.body}
            emailSubject={outreach.subject}
            emailHtml={outreach.html}
            aiLeadId={lead.id}
            logTo={{ leadId: lead.id }}
          />
        </div>
      </div>

      <dl className="surface grid gap-x-6 gap-y-3 p-4 text-sm sm:grid-cols-2">
        {details
          .filter(([, v]) => v?.toString().trim())
          .map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-medium text-muted">{k}</dt>
              <dd className="mt-0.5 break-words text-charcoal">{v}</dd>
            </div>
          ))}
        {listingRealtor ? (
          <div>
            <dt className="text-xs font-medium text-muted">Realtor for this listing</dt>
            <dd className="mt-0.5 text-charcoal">{listingRealtor.company ?? "Unknown"}</dd>
          </div>
        ) : null}
      </dl>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-charcoal">Requests ({requests.length})</h2>
        <ul className="space-y-2">
          {requests.map((r) => (
            <li key={r.id} className="surface px-4 py-3">
              <p className="text-xs font-medium text-muted">{fullDate(r.created_at)}</p>
              <dl className="mt-2 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                {requestDetails(r)
                  .filter(([, v]) => v?.toString().trim())
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs font-medium text-muted">{k}</dt>
                      <dd className="mt-0.5 whitespace-pre-wrap break-words text-charcoal">{v}</dd>
                    </div>
                  ))}
              </dl>
            </li>
          ))}
        </ul>
      </section>

      {comms.missingTable ? (
        <p className="surface px-4 py-3 text-sm text-red-600">
          The communication log table doesn’t exist yet. Run supabase/43-lead-communications.sql, then reload.
        </p>
      ) : (
        <>
          <LogCommForm
            leadId={lead.id}
            listings={apartments.slice(0, 300).map((a) => ({ id: a.id, title: a.title }))}
          />
          <section>
            <h2 className="mb-2 text-sm font-semibold text-charcoal">With the lead ({leadComms.length})</h2>
            {leadComms.length ? (
              <ul className="space-y-2">{leadComms.map((c) => <Entry key={c.id} c={c} />)}</ul>
            ) : (
              <p className="text-sm text-muted">Nothing yet. WhatsApp and email messages started here are logged automatically.</p>
            )}
          </section>
          <section>
            <h2 className="mb-2 text-sm font-semibold text-charcoal">With realtors ({realtorComms.length})</h2>
            {realtorComms.length ? (
              <ul className="space-y-2">
                {realtorComms.map((c) => (
                  <Entry key={c.id} c={c} listingTitle={c.apartment_id ? titles.get(c.apartment_id) : undefined} />
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No realtor messages logged for this request.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
