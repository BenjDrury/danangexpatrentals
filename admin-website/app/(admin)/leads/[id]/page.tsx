import Link from "next/link";
import { notFound } from "next/navigation";
import { getAreaNames, getOutreachApartments } from "@/lib/data";
import {
  getLeadById,
  getLeadCommunications,
  getListingRealtor,
  type LeadCommunication,
} from "@/lib/data/lead-communications";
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
  const lead = await getLeadById(id);
  if (!lead) notFound();

  const [apartments, areas, comms, listingRealtor] = await Promise.all([
    getOutreachApartments(),
    getAreaNames(),
    getLeadCommunications(id),
    lead.apartment_id ? getListingRealtor(lead.apartment_id) : Promise.resolve(null),
  ]);

  const outreach = buildLeadOutreach(lead, apartments, areas);
  const titles = new Map(apartments.map((a) => [a.id, a.title]));
  const leadComms = comms.items.filter((c) => c.counterparty === "lead");
  const realtorComms = comms.items.filter((c) => c.counterparty === "realtor");
  const areaName = areas.find((a) => a.id === lead.area_id)?.name;

  const details: [string, string | null | undefined][] = [
    ["Received", fullDate(lead.created_at)],
    ["Email", lead.email],
    ["WhatsApp", lead.whatsapp],
    ["Zalo", lead.zalo],
    ["Prefers", lead.preferred_contact],
    ["Budget", lead.budget_range],
    ["Move date", lead.move_date],
    ["Stay", lead.length_of_stay],
    ["Area", lead.preferred_area || areaName],
    ["Listing", lead.apartment_id ? titles.get(lead.apartment_id) ?? "Specific listing" : "General search"],
    ["Source", lead.source],
    ["Their notes", lead.notes],
  ];

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <Link href="/leads" className="text-sm text-muted hover:text-ocean">← All leads</Link>
        <div className="mt-2 flex items-center justify-between gap-3">
          <h1 className="page-title">{lead.email || lead.whatsapp || "Lead"}</h1>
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
