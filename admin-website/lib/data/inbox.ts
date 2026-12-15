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

/** Digits only, with Vietnamese "0912…" and "+84 912…" treated as the same number. */
function phoneId(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0") && d.length >= 9 && d.length <= 11) d = `84${d.slice(1)}`;
  return d.length >= 8 ? `p:${d}` : null;
}
const emailId = (raw: string | null | undefined) => (raw && raw.includes("@") ? `e:${raw.trim().toLowerCase()}` : null);

/**
 * Threads that share a phone number or email address are the same person talking to us on several
 * channels or through several requests, so they become one thread. The primary thread (a realtor
 * company first, else the newest lead) keeps its key so replies still go to the right place.
 */
function mergeSamePerson(all: InboxThread[], idents: Map<string, Set<string>>): InboxThread[] {
  const parent = new Map<string, string>();
  const find = (k: string): string => {
    const p = parent.get(k) ?? k;
    if (p === k) return k;
    const r = find(p);
    parent.set(k, r);
    return r;
  };
  const owner = new Map<string, string>(); // identifier -> first thread key that had it
  for (const t of all) {
    parent.set(t.key, find(t.key));
    for (const id of idents.get(t.key) ?? []) {
      const o = owner.get(id);
      if (o === undefined) owner.set(id, t.key);
      else parent.set(find(t.key), find(o));
    }
  }
  const groups = new Map<string, InboxThread[]>();
  for (const t of all) {
    const g = groups.get(find(t.key)) ?? [];
    g.push(t);
    groups.set(find(t.key), g);
  }
  const out: InboxThread[] = [];
  for (const g of groups.values()) {
    if (g.length === 1) {
      out.push(g[0]);
      continue;
    }
    const byRecent = [...g].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
    const primary = byRecent.find((t) => t.key.startsWith("c:")) ?? byRecent.find((t) => t.leadId) ?? byRecent[0];
    const latest = byRecent[0];
    const merged: InboxThread = {
      ...primary,
      phone: primary.phone ?? g.find((t) => t.phone)?.phone ?? null,
      email: primary.email ?? g.find((t) => t.email)?.email ?? null,
      leadId: primary.leadId ?? byRecent.find((t) => t.leadId)?.leadId ?? null,
      lastAt: latest.lastAt,
      lastPreview: latest.lastPreview,
      lastDirection: latest.lastDirection,
      channels: [...new Set(g.flatMap((t) => t.channels))],
      messages: g.flatMap((t) => t.messages),
    };
    out.push(merged);
  }
  return out;
}

type ThreadBase = Omit<InboxThread, "lastAt" | "lastPreview" | "lastDirection" | "channels" | "messages">;

/** Every thread we have logged anything for, newest activity first. */
export async function getInboxThreads(): Promise<InboxThread[]> {
  if (!(await requireAdmin())) return [];
  const supabase = await createClient();
  const [partner, lead, allLeads, mailbox] = await Promise.all([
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
    supabase
      .from("leads")
      .select("id, created_at, email, whatsapp, zalo, preferred_contact, budget_range, move_date, length_of_stay, preferred_area, apartment_id")
      .order("created_at", { ascending: false })
      .limit(4000),
    supabase
      .from("mailbox_messages")
      .select("id, sent_at, direction, from_email, to_emails, subject, body")
      .order("sent_at", { ascending: false })
      .limit(4000),
  ]);
  const requestRows = (allLeads.data ?? []) as Row[];
  const mailRows = (mailbox.data ?? []) as Row[];
  const pRows = (partner.data ?? []) as Row[];
  const lRows = (lead.data ?? []) as Row[];

  const companyIds = [...new Set(pRows.map((r) => str(r.estate_company_id)).filter((v): v is string => !!v))];
  const aptIds = [...new Set(requestRows.map((r) => str(r.apartment_id)).filter((v): v is string => !!v))];
  const [companies, apartments] = await Promise.all([
    companyIds.length
      ? supabase.from("estate_companies").select("id, name, contact_phone, contact_whatsapp, contact_email").in("id", companyIds)
      : { data: [] as Row[] },
    aptIds.length
      ? supabase.from("apartments").select("id, title").in("id", aptIds)
      : { data: [] as Row[] },
  ]);
  const aptTitle = new Map(((apartments.data ?? []) as Row[]).map((a) => [String(a.id), str(a.title)]));
  const coMap = new Map(((companies.data ?? []) as Row[]).map((c) => [String(c.id), c]));
  const leadMap = new Map(requestRows.map((l) => [String(l.id), l]));

  const threads = new Map<string, InboxThread>();
  /** Every phone / email seen for a thread, used afterwards to merge threads of the same person. */
  const idents = new Map<string, Set<string>>();
  const addIdents = (key: string, ...vals: (string | null | undefined)[]) => {
    const set = idents.get(key) ?? new Set<string>();
    for (const v of vals) if (v) set.add(v);
    idents.set(key, set);
  };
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
    addIdents(key, phoneId(phone), phoneId(coPhone), phoneId(str(co?.contact_phone)), emailId(email), emailId(str(co?.contact_email)));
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

  /** The form submission itself is the first thing they said to us. */
  const requestBody = (l: Row) => {
    const apt = str(l.apartment_id) ? aptTitle.get(String(l.apartment_id)) : null;
    const lines = [
      apt ? `Requesting: ${apt}` : "Apartment request",
      str(l.preferred_area) && `Area: ${str(l.preferred_area)}`,
      str(l.budget_range) && `Budget: ${str(l.budget_range)}`,
      str(l.move_date) && `Move-in: ${str(l.move_date)}`,
      str(l.length_of_stay) && `Stay: ${str(l.length_of_stay)}`,
      str(l.whatsapp) && `WhatsApp: ${str(l.whatsapp)}`,
      str(l.zalo) && `Zalo: ${str(l.zalo)}`,
      str(l.preferred_contact) && `Prefers: ${str(l.preferred_contact)}`,
    ];
    return lines.filter(Boolean).join("\n");
  };
  for (const l of requestRows) {
    const leadId = String(l.id);
    addIdents(`l:${leadId}`, phoneId(str(l.whatsapp)), phoneId(str(l.zalo)), emailId(str(l.email)));
    add(
      {
        key: `l:${leadId}`,
        kind: "lead",
        title: str(l.email) || str(l.whatsapp) || "Lead",
        subtitle: str(l.preferred_area) ? `Lead · ${str(l.preferred_area)}` : "Lead",
        phone: str(l.whatsapp)?.replace(/\D/g, "") || null,
        email: str(l.email),
        leadId,
      },
      {
        id: `req:${leadId}`,
        at: String(l.created_at),
        channel: "website",
        direction: "inbound",
        body: requestBody(l),
        subject: "Request from website form",
        note: null,
      }
    );
  }

  for (const r of lRows) {
    const leadId = String(r.lead_id);
    const l = leadMap.get(leadId);
    addIdents(`l:${leadId}`, phoneId(str(l?.whatsapp)), phoneId(str(l?.zalo)), emailId(str(l?.email)));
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

  // Mailbox emails (INBOX + Sent) to or from an address we know. Emails we sent from the admin are already
  // logged, so a mailbox copy with the same recipient and subject within 10 minutes is skipped.
  const known = new Set<string>();
  for (const set of idents.values()) for (const id of set) if (id.startsWith("e:")) known.add(id.slice(2));
  const logged: { email: string; subject: string; at: number }[] = [];
  for (const r of pRows) if (r.channel === "email" && r.direction === "outbound" && str(r.email))
    logged.push({ email: String(r.email).toLowerCase(), subject: (str(r.subject) ?? "").trim().toLowerCase(), at: Date.parse(String(r.created_at)) });
  for (const r of lRows) {
    const le = str(leadMap.get(String(r.lead_id))?.email);
    if (r.channel === "email" && r.direction === "outbound" && le)
      logged.push({ email: le.toLowerCase(), subject: (str(r.subject) ?? "").trim().toLowerCase(), at: Date.parse(String(r.created_at)) });
  }
  for (const r of mailRows) {
    const out = r.direction === "outbound";
    const toList = Array.isArray(r.to_emails) ? (r.to_emails as string[]) : [];
    const other = out ? toList.find((a) => known.has(a)) : str(r.from_email)?.toLowerCase();
    if (!other || !known.has(other)) continue;
    const at = Date.parse(String(r.sent_at));
    const subject = (str(r.subject) ?? "").trim().toLowerCase();
    if (out && logged.some((x) => x.email === other && x.subject === subject && Math.abs(x.at - at) < 600_000)) continue;
    const key = `e:${other}`;
    addIdents(key, emailId(other));
    add(
      { key, kind: "partner", title: other, subtitle: "Contact", phone: null, email: other, leadId: null },
      {
        id: `mail:${r.id}`,
        at: String(r.sent_at),
        channel: "email",
        direction: out ? "outbound" : "inbound",
        body: String(r.body ?? ""),
        subject: str(r.subject),
        note: "mailbox",
      }
    );
  }

  const list = mergeSamePerson([...threads.values()], idents);
  for (const t of list) t.messages.sort((a, b) => a.at.localeCompare(b.at));
  return list.sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}
