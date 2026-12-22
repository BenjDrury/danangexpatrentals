"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { CommTarget } from "@/lib/comm-target";
import { createClient } from "@/lib/supabase/server";
import { normalizeWhatsApp } from "@/lib/whatsapp-account";

/** Adds an outgoing message to the lead's or partner's history. */
export async function logOutgoingMessage(input: {
  target: CommTarget;
  channel: "whatsapp" | "email";
  /** "sent": we sent it ourselves. "opened": handed to WhatsApp or the mail app. */
  source: "sent" | "opened";
  subject?: string;
  body: string;
}): Promise<{ ok?: true; error?: string }> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  const supabase = await createClient();
  // The history must not hold a link that lets someone set the partner's password.
  const body = input.body.replace(/\/invite\/[A-Za-z0-9_-]+/g, "/invite/…").trim();
  const subject = input.subject?.trim() || null;
  const t = input.target;

  if (t.leadId !== undefined) {
    const { error } = await supabase.from("lead_communications").insert({
      lead_id: t.leadId,
      channel: input.channel,
      direction: "outbound",
      counterparty: "lead",
      subject,
      body: body || "Opened a chat (no prepared text).",
    });
    if (error) return { error: error.message };
    revalidatePath(`/leads/${t.leadId}`);
    return { ok: true };
  }

  const phone = t.phone ? normalizeWhatsApp(t.phone) : null;
  let companyId = t.companyId || null;
  if (!companyId && phone) {
    const { data } = await supabase
      .from("estate_companies")
      .select("id")
      .or(`contact_phone.eq.+${phone},contact_whatsapp.eq.+${phone}`)
      .limit(1);
    companyId = data?.[0]?.id ?? null;
  }
  const { error } = await supabase.from("partner_communications").insert({
    estate_company_id: companyId,
    phone,
    email: t.email?.trim().toLowerCase() || null,
    contact_name: t.name?.trim() || null,
    channel: input.channel,
    direction: "outbound",
    source: input.source,
    subject,
    body,
  });
  if (error) return { error: error.message };
  revalidatePath("/partner-applications");
  // Sending a login link closes the "send_access" task (62-requested-access.sql).
  if (body.includes("/invite/")) revalidatePath("/tasks");
  return { ok: true };
}
