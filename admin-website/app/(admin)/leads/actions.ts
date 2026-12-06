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

export async function generateLeadEmailWithAi(leadId: string): Promise<
  | { error: string }
  | { error?: undefined; subject: string; text: string; html: string; summary: string }
> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };
  try {
    const r = await generateAiOutreach(leadId);
    const f = r.filters;
    const parts = [
      f.area_ids.length ? `areas: ${f.area_ids.join(", ")}` : null,
      f.min_price || f.max_price ? `price: ${f.min_price ?? "…"}–${f.max_price ?? "…"}` : null,
      f.min_bedrooms ? `${f.min_bedrooms}+ bed` : null,
      f.keywords.length ? `must-have: ${f.keywords.join(", ")}` : null,
    ].filter(Boolean);
    return {
      subject: r.subject,
      text: r.text,
      html: r.html,
      summary: `AI filters → ${parts.join(" · ") || "none"} (${r.matched} matching listings)`,
    };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "AI generation failed." };
  }
}
