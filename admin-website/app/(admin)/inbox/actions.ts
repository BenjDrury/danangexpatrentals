"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { readMailbox } from "@/lib/email/mailbox-sync";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CHANNELS = ["whatsapp", "email", "zalo", "phone", "note"] as const;
type Channel = (typeof CHANNELS)[number];
type Direction = "outbound" | "inbound" | "internal";

type Target =
  | { table: "partner"; companyId: string | null; phone: string | null; email: string | null; name: string | null }
  | { table: "lead"; leadId: string };

/** Turns a thread key (see InboxThread.key) into who the message belongs to. */
async function resolveTarget(key: string): Promise<Target | null> {
  const supabase = await createClient();
  const [kind, ...rest] = key.split(":");
  const value = rest.join(":");
  if (kind === "l" && UUID.test(value)) return { table: "lead", leadId: value };
  if (kind === "c" && UUID.test(value)) {
    const { data } = await supabase
      .from("estate_companies")
      .select("name, contact_phone, contact_whatsapp, contact_email")
      .eq("id", value)
      .maybeSingle();
    const raw = data?.contact_whatsapp || data?.contact_phone;
    return {
      table: "partner",
      companyId: value,
      phone: raw ? String(raw).replace(/\D/g, "") : null,
      email: data?.contact_email ?? null,
      name: data?.name ?? null,
    };
  }
  if (kind === "p" && /^\d{8,15}$/.test(value)) return { table: "partner", companyId: null, phone: value, email: null, name: null };
  if (kind === "e" && /^[^\s@]+@[^\s@]+$/.test(value)) return { table: "partner", companyId: null, phone: null, email: value, name: null };
  return null;
}

function row(target: Target, m: { at?: string; channel: Channel; direction: Direction; body: string; source?: string }) {
  if (target.table === "lead") {
    return {
      lead_id: target.leadId,
      ...(m.at ? { created_at: m.at } : {}),
      channel: m.channel,
      direction: m.direction,
      counterparty: "lead",
      body: m.body,
    };
  }
  return {
    ...(m.at ? { created_at: m.at } : {}),
    estate_company_id: target.companyId,
    phone: target.phone,
    email: target.email,
    contact_name: target.name,
    channel: m.channel,
    direction: m.direction,
    source: m.source ?? "sent",
    body: m.body,
  };
}

const tableOf = (t: Target) => (t.table === "lead" ? "lead_communications" : "partner_communications");

/** Adds one message (something we sent, a reply we got, or a note) to a thread. */
export async function logThreadMessage(input: {
  key: string;
  channel: string;
  direction: Direction;
  body: string;
}): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const body = input.body.trim();
  if (!body) return { error: "Write something to log." };
  if (!CHANNELS.includes(input.channel as Channel)) return { error: "Unknown channel." };
  const target = await resolveTarget(input.key);
  if (!target) return { error: "Unknown thread." };
  const supabase = await createClient();
  const { error } = await supabase
    .from(tableOf(target))
    .insert(row(target, { channel: input.channel as Channel, direction: input.direction, body }));
  if (error) return { error: error.message };
  revalidatePath("/inbox");
  return { ok: true };
}

/** Imports a pasted WhatsApp chat into a thread. Messages already there are skipped. */
export async function importChat(input: {
  key: string;
  messages: { at: string; direction: "outbound" | "inbound"; body: string }[];
}): Promise<{ ok?: true; added?: number; skipped?: number; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const target = await resolveTarget(input.key);
  if (!target) return { error: "Unknown thread." };
  const msgs = input.messages
    .filter((m) => m.body?.trim() && !Number.isNaN(Date.parse(m.at)))
    .slice(0, 2000)
    .map((m) => ({ ...m, body: m.body.trim(), at: new Date(m.at).toISOString() }));
  if (msgs.length === 0) return { error: "No messages found in that text." };

  const supabase = await createClient();
  const q = supabase.from(tableOf(target)).select("created_at, body");
  const { data: existing } =
    target.table === "lead"
      ? await q.eq("lead_id", target.leadId)
      : target.companyId
        ? await q.eq("estate_company_id", target.companyId)
        : target.phone
          ? await q.eq("phone", target.phone)
          : await q.eq("email", target.email ?? "");
  const seen = new Set((existing ?? []).map((e) => `${Date.parse(String(e.created_at))}|${String(e.body).trim()}`));
  const fresh = msgs.filter((m) => !seen.has(`${Date.parse(m.at)}|${m.body}`));
  if (fresh.length) {
    const { error } = await supabase
      .from(tableOf(target))
      .insert(fresh.map((m) => row(target, { at: m.at, channel: "whatsapp", direction: m.direction, body: m.body, source: "whatsapp_import" })));
    if (error) return { error: error.message };
  }
  revalidatePath("/inbox");
  return { ok: true, added: fresh.length, skipped: msgs.length - fresh.length };
}

/** Pulls emails to/from addresses we already know out of the mailbox (INBOX + Sent) into the inbox. */
export async function syncMailbox(): Promise<{ ok: true; added: number; scanned: number } | { ok: false; error: string }> {
  if (!(await requireAdmin())) return { ok: false, error: "Not allowed." };
  const supabase = await createClient();
  const [leads, companies, comms, latest] = await Promise.all([
    supabase.from("leads").select("email").not("email", "is", null).limit(10000),
    supabase.from("estate_companies").select("contact_email").not("contact_email", "is", null).limit(10000),
    supabase.from("partner_communications").select("email").not("email", "is", null).limit(10000),
    supabase.from("mailbox_messages").select("sent_at").order("sent_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const known = new Set<string>();
  for (const r of [...(leads.data ?? []), ...(comms.data ?? [])]) {
    const e = String((r as { email?: string }).email ?? "").trim().toLowerCase();
    if (e.includes("@")) known.add(e);
  }
  for (const r of companies.data ?? []) {
    const e = String((r as { contact_email?: string }).contact_email ?? "").trim().toLowerCase();
    if (e.includes("@")) known.add(e);
  }
  const DAY = 86_400_000;
  const last = latest.data?.sent_at ? new Date(String(latest.data.sent_at)).getTime() : null;
  const since = new Date(last ? last - 2 * DAY : Date.now() - 90 * DAY);
  try {
    const { rows, scanned } = await readMailbox(known, since);
    if (rows.length) {
      const { error } = await supabase.from("mailbox_messages").upsert(rows, { onConflict: "message_id", ignoreDuplicates: true });
      if (error) return { ok: false, error: error.message };
    }
    revalidatePath("/inbox");
    return { ok: true, added: rows.length, scanned };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not read the mailbox." };
  }
}

// ---------- pipeline: customer + realtor status, customer shortlist ----------

type Row = Record<string, unknown>;
const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null);

/** A short name for a customer in notes posted to realtors. */
async function customerName(supabase: Awaited<ReturnType<typeof createClient>>, customerId: string) {
  const { data } = await supabase
    .from("leads")
    .select("id, email, whatsapp")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const l = data as Row | null;
  return { latestLeadId: l ? String(l.id) : null, name: String(l?.email || l?.whatsapp || "A renter") };
}

/**
 * Sets a renter's status and posts a note to every realtor we are already talking to about one of
 * their shortlisted listings.
 */
export async function setCustomerStatus(customerId: string, status: string): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const { CUSTOMER_STATUSES, customerStatusLabel } = await import("@/lib/pipeline");
  if (!UUID.test(customerId) || !CUSTOMER_STATUSES.some((s) => s.value === status)) return { error: "Invalid status." };
  const supabase = await createClient();
  const { data: before } = await supabase.from("customers").select("status").eq("id", customerId).maybeSingle();
  if (!before) return { error: "Customer not found." };
  if (before.status === status) return { ok: true };
  const { error } = await supabase
    .from("customers")
    .update({ status, status_changed_at: new Date().toISOString() })
    .eq("id", customerId);
  if (error) return { error: error.message };

  const { name, latestLeadId } = await customerName(supabase, customerId);
  if (latestLeadId) {
    await supabase.from("lead_communications").insert({
      lead_id: latestLeadId,
      channel: "note",
      direction: "internal",
      counterparty: "lead",
      body: `Status: ${customerStatusLabel(before.status)} → ${customerStatusLabel(status)}`,
    });
  }

  const { data: shortlist } = await supabase
    .from("customer_listings")
    .select("apartment_id, apartments(title, estate_company_id)")
    .eq("customer_id", customerId);
  const byCompany = new Map<string, string[]>();
  for (const r of (shortlist ?? []) as Row[]) {
    const a = one(r.apartments as Row | Row[] | null);
    const co = a?.estate_company_id ? String(a.estate_company_id) : null;
    if (co) byCompany.set(co, [...(byCompany.get(co) ?? []), String(a?.title ?? "a listing")]);
  }
  if (byCompany.size) {
    // Only realtors we already have a conversation with get a note; no empty threads for the rest.
    const { data: talking } = await supabase
      .from("partner_communications")
      .select("estate_company_id")
      .in("estate_company_id", [...byCompany.keys()])
      .neq("source", "system");
    const active = new Set(((talking ?? []) as Row[]).map((r) => String(r.estate_company_id)));
    const notes = [...byCompany]
      .filter(([co]) => active.has(co))
      .map(([co, titles]) => ({
        estate_company_id: co,
        channel: "note",
        direction: "internal",
        source: "system",
        body: `Lead ${name} (${titles.map((t) => `"${t}"`).join(", ")}) is now: ${customerStatusLabel(status)}`,
      }));
    if (notes.length) await supabase.from("partner_communications").insert(notes);
  }
  revalidatePath("/inbox");
  return { ok: true };
}

/**
 * Sets where we stand with a realtor and posts a note to every open renter who has one of
 * that realtor's listings on their shortlist.
 */
export async function setRealtorStatus(companyId: string, status: string): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const { REALTOR_STATUSES, realtorStatusLabel, OPEN_CUSTOMER_STATUSES } = await import("@/lib/pipeline");
  if (!UUID.test(companyId) || !REALTOR_STATUSES.some((s) => s.value === status)) return { error: "Invalid status." };
  const supabase = await createClient();
  const [{ data: co }, { data: prev }] = await Promise.all([
    supabase.from("estate_companies").select("name").eq("id", companyId).maybeSingle(),
    supabase.from("realtor_status").select("status").eq("estate_company_id", companyId).maybeSingle(),
  ]);
  if (!co) return { error: "Realtor not found." };
  const before = prev?.status ?? "active";
  if (before === status) return { ok: true };
  const { error } =
    status === "active"
      ? await supabase.from("realtor_status").delete().eq("estate_company_id", companyId)
      : await supabase
          .from("realtor_status")
          .upsert({ estate_company_id: companyId, status, updated_at: new Date().toISOString() });
  if (error) return { error: error.message };

  await supabase.from("partner_communications").insert({
    estate_company_id: companyId,
    channel: "note",
    direction: "internal",
    source: "system",
    body: `Status: ${realtorStatusLabel(before)} → ${realtorStatusLabel(status)}`,
  });

  const { data: interest } = await supabase
    .from("customer_listings")
    .select("customer_id, apartment_id, apartments!inner(title, estate_company_id), customers!inner(status)")
    .eq("apartments.estate_company_id", companyId)
    .in("customers.status", [...OPEN_CUSTOMER_STATUSES]);
  const byCustomer = new Map<string, { id: string; title: string }[]>();
  for (const r of (interest ?? []) as Row[]) {
    const a = one(r.apartments as Row | Row[] | null);
    const k = String(r.customer_id);
    byCustomer.set(k, [...(byCustomer.get(k) ?? []), { id: String(r.apartment_id), title: String(a?.title ?? "a listing") }]);
  }
  const notes = [];
  for (const [customerId, listings] of byCustomer) {
    const { latestLeadId } = await customerName(supabase, customerId);
    if (!latestLeadId) continue;
    notes.push({
      lead_id: latestLeadId,
      channel: "note",
      direction: "internal",
      counterparty: "realtor",
      realtor_name: co.name ?? "Realtor",
      apartment_id: listings[0].id,
      body: `Realtor ${co.name ?? ""} (${listings.map((l) => `"${l.title}"`).join(", ")}) is now: ${realtorStatusLabel(status)}`,
    });
  }
  if (notes.length) await supabase.from("lead_communications").insert(notes);
  revalidatePath("/inbox");
  revalidatePath("/tasks");
  return { ok: true };
}

/** Puts a listing on a customer's shortlist (or takes it off). */
export async function setCustomerListing(
  customerId: string,
  apartmentId: string,
  on: boolean
): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  if (!UUID.test(customerId) || !UUID.test(apartmentId)) return { error: "Invalid listing." };
  const supabase = await createClient();
  const { error } = on
    ? await supabase
        .from("customer_listings")
        .upsert({ customer_id: customerId, apartment_id: apartmentId, source: "manual" }, { onConflict: "customer_id,apartment_id", ignoreDuplicates: true })
    : await supabase.from("customer_listings").delete().eq("customer_id", customerId).eq("apartment_id", apartmentId);
  if (error) return { error: error.message };
  revalidatePath("/inbox");
  return { ok: true };
}

/**
 * Sets by hand what the realtor said about one of a renter's homes. An answer of null clears it, and the inbox goes
 * back to working it out from the messages.
 */
export async function setHomeAnswer(
  customerId: string,
  apartmentId: string,
  answer: string | null,
  note: string
): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const { HOME_NOTE_MAX, isHomeAnswer } = await import("@/lib/home-answers");
  if (!UUID.test(customerId) || !UUID.test(apartmentId)) return { error: "Invalid listing." };
  if (answer !== null && !isHomeAnswer(answer)) return { error: "Invalid answer." };
  const text = note.trim();
  if (text.length > HOME_NOTE_MAX) return { error: `Keep the note under ${HOME_NOTE_MAX} characters.` };
  const supabase = await createClient();
  const { data: before, error: readError } = await supabase
    .from("customer_listings")
    .select("realtor_answer, realtor_answer_at")
    .eq("customer_id", customerId)
    .eq("apartment_id", apartmentId)
    .maybeSingle();
  if (readError) return { error: readError.message };
  if (!before) return { error: "This home is no longer on the renter's list." };
  // Editing only the note keeps the date of the answer.
  const at = answer && before.realtor_answer === answer && before.realtor_answer_at ? before.realtor_answer_at : new Date().toISOString();
  const { error } = await supabase
    .from("customer_listings")
    .update(
      answer
        ? { realtor_answer: answer, realtor_answer_note: text || null, realtor_answer_at: at }
        : { realtor_answer: null, realtor_answer_note: null, realtor_answer_at: null }
    )
    .eq("customer_id", customerId)
    .eq("apartment_id", apartmentId);
  if (error) return { error: error.message };
  revalidatePath("/inbox");
  return { ok: true };
}

/**
 * Approves an introduction a realtor asked for, or takes the approval back. Approved, that one realtor sees that
 * one renter's contact details in Partner Studio. Nothing is sent to anyone.
 */
export async function setIntroApproved(
  requestId: string,
  approved: boolean
): Promise<{ approvedAt?: string | null; error?: string }> {
  const session = await requireAdmin();
  if (!session) return { error: "Unauthorized." };
  if (!UUID.test(requestId)) return { error: "Invalid request." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("renter_intro_requests")
    .update(approved ? { approved_at: new Date().toISOString(), approved_by: session.user.id } : { approved_at: null, approved_by: null })
    .eq("id", requestId)
    .select("approved_at")
    .maybeSingle();
  if (error) return { error: error.message };
  if (!data) return { error: "This request no longer exists." };
  revalidatePath("/inbox");
  return { approvedAt: (data.approved_at as string | null) ?? null };
}
