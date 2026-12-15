import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

export type InboxMessage = {
  id: string;
  at: string;
  channel: string;
  direction: "outbound" | "inbound" | "internal";
  body: string;
  subject: string | null;
  /** "sent", "opened", "whatsapp_import" for partners; the realtor's name for a lead thread. */
  note: string | null;
};

export type InboxThread = {
  /** c:<company id>, p:<phone digits>, e:<email>, x:<row id> or l:<lead id>. */
  key: string;
  kind: "partner" | "lead";
  title: string;
  subtitle: string | null;
  phone: string | null;
  email: string | null;
  leadId: string | null;
  lastAt: string;
  lastPreview: string;
  lastDirection: InboxMessage["direction"];
  channels: string[];
  messages: InboxMessage[];
};

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" && v ? v : null);

const preview = (body: string) => body.replace(/\s+/g, " ").trim().slice(0, 110);

type ThreadBase = Omit<InboxThread, "lastAt" | "lastPreview" | "lastDirection" | "channels" | "messages">;

/** Every thread we have logged anything for, newest activity first. */
export async function getInboxThreads(): Promise<InboxThread[]> {
  if (!(await requireAdmin())) return [];
  const supabase = await createClient();
  const [partner, lead] = await Promise.all([
    supabase
      .from("partner_communications")
      .select("id, created_at, estate_company_id, phone, email, contact_name, channel, direction, source, subject, body")
      .order("created_at", { ascending: false })
      .limit(4000),
    supabase
      .from("lead_communications")
      .select("id, created_at, lead_id, channel, direction, counterparty, realtor_name, subject, body")
      .order("created_at", { ascending: false })
      .limit(4000),
  ]);
  const pRows = (partner.data ?? []) as Row[];
  const lRows = (lead.data ?? []) as Row[];

  const companyIds = [...new Set(pRows.map((r) => str(r.estate_company_id)).filter((v): v is string => !!v))];
  const leadIds = [...new Set(lRows.map((r) => str(r.lead_id)).filter((v): v is string => !!v))];
  const [companies, leads] = await Promise.all([
    companyIds.length
      ? supabase.from("estate_companies").select("id, name, contact_phone, contact_whatsapp, contact_email").in("id", companyIds)
      : { data: [] as Row[] },
    leadIds.length
      ? supabase.from("leads").select("id, email, whatsapp, preferred_area").in("id", leadIds)
      : { data: [] as Row[] },
  ]);
  const coMap = new Map(((companies.data ?? []) as Row[]).map((c) => [String(c.id), c]));
  const leadMap = new Map(((leads.data ?? []) as Row[]).map((l) => [String(l.id), l]));

  const threads = new Map<string, InboxThread>();
  const add = (base: ThreadBase, m: InboxMessage) => {
    let t = threads.get(base.key);
    if (!t) {
      t = { ...base, lastAt: m.at, lastPreview: preview(m.body), lastDirection: m.direction, channels: [], messages: [] };
      threads.set(base.key, t);
    }
    t.messages.push(m);
    if (!t.channels.includes(m.channel)) t.channels.push(m.channel);
    if (m.at > t.lastAt) {
      t.lastAt = m.at;
      t.lastPreview = preview(m.body);
      t.lastDirection = m.direction;
    }
    if (!t.phone) t.phone = base.phone;
    if (!t.email) t.email = base.email;
  };

  for (const r of pRows) {
    const companyId = str(r.estate_company_id);
    const phone = str(r.phone);
    const email = str(r.email);
    const co = companyId ? coMap.get(companyId) : undefined;
    const key = companyId ? `c:${companyId}` : phone ? `p:${phone}` : email ? `e:${email}` : `x:${r.id}`;
    const coPhone = str(co?.contact_whatsapp) || str(co?.contact_phone);
    add(
      {
        key,
        kind: "partner",
        title: str(co?.name) || str(r.contact_name) || (phone ? `+${phone}` : email) || "Unknown",
        subtitle: companyId ? "Realtor / partner" : "Contact",
        phone: phone || (coPhone ? coPhone.replace(/\D/g, "") : null),
        email: email || str(co?.contact_email),
        leadId: null,
      },
      {
        id: String(r.id),
        at: String(r.created_at),
        channel: String(r.channel),
        direction: r.direction as InboxMessage["direction"],
        body: String(r.body ?? ""),
        subject: str(r.subject),
        note: str(r.source),
      }
    );
  }

  for (const r of lRows) {
    const leadId = String(r.lead_id);
    const l = leadMap.get(leadId);
    add(
      {
        key: `l:${leadId}`,
        kind: "lead",
        title: str(l?.email) || str(l?.whatsapp) || "Lead",
        subtitle: str(l?.preferred_area) ? `Lead · ${str(l?.preferred_area)}` : "Lead",
        phone: str(l?.whatsapp)?.replace(/\D/g, "") || null,
        email: str(l?.email),
        leadId,
      },
      {
        id: String(r.id),
        at: String(r.created_at),
        channel: String(r.channel),
        direction: r.direction as InboxMessage["direction"],
        body: String(r.body ?? ""),
        subject: str(r.subject),
        note: r.counterparty === "realtor" ? str(r.realtor_name) || "Realtor" : null,
      }
    );
  }

  const list = [...threads.values()];
  for (const t of list) t.messages.sort((a, b) => a.at.localeCompare(b.at));
  return list.sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}
