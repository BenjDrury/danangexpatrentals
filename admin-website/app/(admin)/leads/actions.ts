"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { sendSmtpEmail } from "@/lib/email/smtp";
import { generateAiOutreach } from "@/lib/email/ai-outreach";

export async function sendLeadEmail(input: {
  /** When set, the sent email is logged on the lead's communication timeline. */
  leadId?: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ ok?: true; error?: string }> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };
  const to = input.to.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return { error: "Invalid recipient." };
  if (!input.subject.trim()) return { error: "Subject is required." };
  const res = await sendSmtpEmail({
    to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });
  if (res.ok && input.leadId) {
    const supabase = await createClient();
    await supabase.from("lead_communications").insert({
      lead_id: input.leadId,
      channel: "email",
      direction: "outbound",
      counterparty: "lead",
      subject: input.subject,
      body: input.text,
    });
    revalidatePath(`/leads/${input.leadId}`);
  }
  return res;
}

export async function logLeadCommunication(input: {
  leadId: string;
  channel: "email" | "whatsapp" | "zalo" | "phone" | "note";
  direction: "outbound" | "inbound" | "internal";
  counterparty: "lead" | "realtor";
  realtorName?: string;
  apartmentId?: string;
  subject?: string;
  body: string;
}): Promise<{ ok?: true; error?: string }> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };
  if (!input.body.trim()) return { error: "Write something to log." };
  const supabase = await createClient();
  const { error } = await supabase.from("lead_communications").insert({
    lead_id: input.leadId,
    channel: input.channel,
    direction: input.direction,
    counterparty: input.counterparty,
    realtor_name: input.realtorName?.trim() || null,
    apartment_id: input.apartmentId || null,
    subject: input.subject?.trim() || null,
    body: input.body.trim(),
  });
  if (error) return { error: error.message };
  revalidatePath(`/leads/${input.leadId}`);
  return { ok: true };
}

export type EmailDraft = {
  id: string;
  createdAt: string;
  subject: string;
  text: string;
  html: string;
  instructions: string | null;
  summary: string | null;
};

const DRAFT_COLUMNS = "id, created_at, subject, body, html, instructions, summary";

function toDraft(r: Record<string, unknown>): EmailDraft {
  return {
    id: String(r.id),
    createdAt: String(r.created_at),
    subject: String(r.subject),
    text: String(r.body),
    html: String(r.html),
    instructions: (r.instructions as string | null) ?? null,
    summary: (r.summary as string | null) ?? null,
  };
}

export async function listLeadEmailDrafts(leadId: string): Promise<EmailDraft[]> {
  if (!(await requireAdmin())) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("lead_email_drafts")
    .select(DRAFT_COLUMNS)
    .eq("lead_id", leadId)
    .order("created_at", { ascending: true });
  return (data ?? []).map(toDraft);
}

export async function generateLeadEmailWithAi(
  leadId: string,
  instructions = ""
): Promise<{ error: string } | { error?: undefined; draft: EmailDraft; saved: boolean }> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };
  try {
    const r = await generateAiOutreach(leadId, instructions);
    const f = r.filters;
    const parts = [
      f.area_ids.length ? `areas: ${f.area_ids.join(", ")}` : null,
      f.min_price || f.max_price ? `price: ${f.min_price ?? "…"}–${f.max_price ?? "…"}` : null,
      f.min_bedrooms ? `${f.min_bedrooms}+ bed` : null,
      f.keywords.length ? `must-have: ${f.keywords.join(", ")}` : null,
    ].filter(Boolean);
    const row = {
      lead_id: leadId,
      subject: r.subject,
      body: r.text,
      html: r.html,
      instructions: instructions.trim() || null,
      summary: `AI filters → ${parts.join(" · ") || "none"} (${r.matched} matching listings)`,
    };
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("lead_email_drafts")
      .insert(row)
      .select(DRAFT_COLUMNS)
      .single();
    // A failed save must not throw away text that was already paid for.
    if (error || !data) {
      const now = new Date().toISOString();
      return { draft: toDraft({ ...row, id: `unsaved-${now}`, created_at: now }), saved: false };
    }
    return { draft: toDraft(data), saved: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "AI generation failed." };
  }
}
