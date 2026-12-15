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
