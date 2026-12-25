import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { emailId, phoneId } from "@/lib/contact-identity";
import { isCustomerActive, isRealtorActive } from "@/lib/pipeline";

/** A realtor's request to meet a renter, with what approving it would show them. */
export type IntroRequest = {
  id: string;
  companyName: string;
  companyWhatsapp: string | null;
  /** What the realtor sees once approved: the latest of each the renter gave. */
  renter: { email: string | null; whatsapp: string | null; zalo: string | null };
  approvedAt: string | null;
};

export type InboxMessage = {
  id: string;
  at: string;
  channel: string;
  direction: "outbound" | "inbound" | "internal";
  body: string;
  subject: string | null;
  /** "sent", "opened", "whatsapp_import" for partners; the realtor's name for a lead thread. */
  note: string | null;
  /** Set on a request for an introduction: it can be approved right there. */
  intro?: IntroRequest;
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
  /** The renter behind a lead thread (customers table). */
  customerId: string | null;
  /** The realtor company behind a partner thread. */
  companyId: string | null;
  /** Customer status for lead threads, realtor status for partner threads. */
  status: string | null;
  /** False once a customer is closed/lost or a realtor is lost. */
  active: boolean;
  /** Customer status whenever a customer is attached (also on a realtor thread merged with a lead). */
  customerStatus: string | null;
  lastAt: string;
  lastPreview: string;
  lastDirection: InboxMessage["direction"];
  channels: string[];
  messages: InboxMessage[];
};

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" && v ? v : null);

const preview = (body: string) => body.replace(/\s+/g, " ").trim().slice(0, 110);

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
      customerId: primary.customerId ?? byRecent.find((t) => t.customerId)?.customerId ?? null,
      companyId: primary.companyId ?? byRecent.find((t) => t.companyId)?.companyId ?? null,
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

type ThreadBase = Omit<InboxThread, "lastAt" | "lastPreview" | "lastDirection" | "channels" | "messages" | "status" | "active" | "customerStatus">;

/** Every thread we have logged anything for, newest activity first. */
export async function getInboxThreads(): Promise<InboxThread[]> {
  if (!(await requireAdmin())) return [];
  const supabase = await createClient();
  const [partner, lead, allLeads, mailbox, customers, realtorStatus, intros] = await Promise.all([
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
      .select("id, created_at, customer_id, email, whatsapp, zalo, preferred_contact, budget_range, move_date, length_of_stay, preferred_area, apartment_id")
      .order("created_at", { ascending: false })
      .limit(4000),
    supabase
      .from("mailbox_messages")
      .select("id, sent_at, direction, from_email, to_emails, subject, body")
      .order("sent_at", { ascending: false })
      .limit(4000),
    supabase.from("customers").select("id, status"),
    supabase.from("realtor_status").select("estate_company_id, status"),
    supabase
      .from("renter_intro_requests")
      .select("id, created_at, estate_company_id, lead_id, apartment_id, approved_at")
      .order("created_at", { ascending: false })
      .limit(1000),
  ]);
  const customerStatus = new Map(((customers.data ?? []) as Row[]).map((c) => [String(c.id), String(c.status)]));
  const realtorStatusOf = new Map(((realtorStatus.data ?? []) as Row[]).map((r) => [String(r.estate_company_id), String(r.status)]));
  const requestRows = (allLeads.data ?? []) as Row[];
  const mailRows = (mailbox.data ?? []) as Row[];
  const pRows = (partner.data ?? []) as Row[];
  const lRows = (lead.data ?? []) as Row[];
  const introRows = (intros.data ?? []) as Row[];

  const companyIds = [...new Set([...pRows, ...introRows].map((r) => str(r.estate_company_id)).filter((v): v is string => !!v))];
  const aptIds = [...new Set([...requestRows, ...introRows].map((r) => str(r.apartment_id)).filter((v): v is string => !!v))];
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
      t = { ...base, status: null, active: true, customerStatus: null, lastAt: m.at, lastPreview: preview(m.body), lastDirection: m.direction, channels: [], messages: [] };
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
        customerId: null,
        companyId,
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
    const customerId = str(l.customer_id);
    addIdents(`l:${leadId}`, phoneId(str(l.whatsapp)), phoneId(str(l.zalo)), emailId(str(l.email)), customerId && `u:${customerId}`);
    add(
      {
        key: `l:${leadId}`,
        kind: "lead",
        title: str(l.email) || str(l.whatsapp) || "Lead",
        subtitle: str(l.preferred_area) ? `Lead · ${str(l.preferred_area)}` : "Lead",
        phone: str(l.whatsapp)?.replace(/\D/g, "") || null,
        email: str(l.email),
        leadId,
        customerId,
        companyId: null,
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
        customerId: str(l?.customer_id),
        companyId: null,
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

  /** Same rule as Partner Studio (latestContact there): the newest value of each, over all their requests. */
  const renterContact = (l: Row | undefined): IntroRequest["renter"] => {
    const theirs = !l ? [] : str(l.customer_id) ? requestRows.filter((x) => x.customer_id === l.customer_id) : [l];
    const pick = (key: string) => theirs.map((x) => str(x[key])).find(Boolean) ?? null;
    return { email: pick("email"), whatsapp: pick("whatsapp"), zalo: pick("zalo") };
  };

  // A realtor asked in Partner Studio to meet a renter: a message from them, and a note on the renter's thread.
  for (const r of introRows) {
    const companyId = String(r.estate_company_id);
    const co = coMap.get(companyId);
    const l = leadMap.get(String(r.lead_id));
    const name = str(co?.name) || "A realtor";
    const coPhone = str(co?.contact_whatsapp) || str(co?.contact_phone);
    const apt = str(r.apartment_id) ? aptTitle.get(String(r.apartment_id)) : null;
    const intro: IntroRequest = {
      id: String(r.id),
      companyName: name,
      companyWhatsapp: coPhone,
      renter: renterContact(l),
      approvedAt: str(r.approved_at),
    };
    const key = `c:${companyId}`;
    addIdents(key, phoneId(coPhone), phoneId(str(co?.contact_phone)), emailId(str(co?.contact_email)));
    add(
      {
        key,
        kind: "partner",
        title: name,
        subtitle: "Realtor / partner",
        phone: coPhone?.replace(/\D/g, "") || null,
        email: str(co?.contact_email),
        leadId: null,
        customerId: null,
        companyId,
      },
      {
        id: `intro:${r.id}`,
        at: String(r.created_at),
        channel: "studio",
        direction: "inbound",
        body: [
          "Wants to be introduced to this renter:",
          str(l?.email) && `Email: ${str(l?.email)}`,
          str(l?.whatsapp) && `WhatsApp: ${str(l?.whatsapp)}`,
          str(l?.preferred_area) && `Area: ${str(l?.preferred_area)}`,
          str(l?.budget_range) && `Budget: ${str(l?.budget_range)}`,
          str(l?.move_date) && `Move-in: ${str(l?.move_date)}`,
          str(l?.length_of_stay) && `Stay: ${str(l?.length_of_stay)}`,
          apt && `Their listing: ${apt}`,
        ]
          .filter(Boolean)
          .join("\n"),
        subject: "Requested a renter",
        note: null,
        intro,
      }
    );
    const leadKey = `l:${r.lead_id}`;
    const renter = threads.get(leadKey);
    if (renter)
      add(renter, {
        id: `intro-note:${r.id}`,
        at: String(r.created_at),
        channel: "note",
        direction: "internal",
        body: `${name} asked to be introduced to this renter${apt ? ` for "${apt}"` : ""}.`,
        subject: null,
        note: null,
        intro,
      });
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
      { key, kind: "partner", title: other, subtitle: "Contact", phone: null, email: other, leadId: null, customerId: null, companyId: null },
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
  for (const t of list) {
    t.messages.sort((a, b) => a.at.localeCompare(b.at));
    // Status notes are bookkeeping: the list shows and sorts by the last real message.
    const real = [...t.messages].reverse().find((m) => m.direction !== "internal") ?? t.messages[t.messages.length - 1];
    if (real) {
      t.lastAt = real.at;
      t.lastPreview = preview(real.body);
      t.lastDirection = real.direction;
    }
    t.customerStatus = t.customerId ? customerStatus.get(t.customerId) || "open" : null;
    if (t.kind === "lead") {
      t.status = t.customerStatus || "open";
      t.active = isCustomerActive(t.status);
    } else {
      t.status = (t.companyId && realtorStatusOf.get(t.companyId)) || "active";
      t.active = isRealtorActive(t.status);
    }
  }
  return list.sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

export type ChatWith = { companyId: string } | { leadId: string };

/** The inbox chat with one realtor or renter; null when nothing is logged with them yet. */
export async function getChatWith(who: ChatWith): Promise<InboxThread | null> {
  if (!(await requireAdmin())) return null;
  // Found by one of its messages: a merged chat keeps the id of only one of its companies or requests.
  let messageId: string | null = null;
  if ("leadId" in who) messageId = `req:${who.leadId}`;
  else {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("partner_communications")
      .select("id")
      .eq("estate_company_id", who.companyId)
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) throw new Error(error.message);
    messageId = data?.[0] ? String(data[0].id) : null;
  }
  if (!messageId) return null;
  const threads = await getInboxThreads();
  return threads.find((t) => t.messages.some((m) => m.id === messageId)) ?? null;
}
