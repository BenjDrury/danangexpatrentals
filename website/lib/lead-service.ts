import {
  LEAD_NOTIFY_EMAIL,
  RESEND_FROM_EMAIL,
  RESEND_REPLY_TO_EMAIL,
} from "backend";
import { Resend } from "resend";
import { supabase } from "@/lib/supabase";
import { captureServer } from "@/lib/analytics-server";
import { WHATSAPP_URL } from "@/app/lib/contact-links";
import { apartmentPath } from "@/lib/area-utils";
import { absoluteUrl } from "@/lib/seo";
import { sendLeadAutoReply } from "@/lib/lead-auto-reply";
import { refusedByLimit, TOO_MANY } from "@/lib/form-limits";

const resend = new Resend(process.env.RESEND_API_KEY);

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type LeadInput = {
  /** Email or WhatsApp: at least one is set (checkRequestContact, or the API's own check). */
  email: string | null;
  whatsapp?: string | null;
  zalo?: string | null;
  preferred_contact?: "email" | "whatsapp" | "zalo" | null;
  budget_range?: string | null;
  move_date?: string | null;
  length_of_stay?: string | null;
  preferred_area?: string | null;
  apartment_id?: string | null;
  area_id?: string | null;
  notes?: string | null;
  /** "website" for the form; "ai_agent" for the public API. */
  channel?: "website" | "ai_agent";
  /** Tag of the post that brought the renter here (lib/came-from.ts); saved as the source. */
  came_from?: string | null;
  agent_name?: string | null;
};

export type LeadResult = { ok: true } | { ok: false; error: string; tooMany?: true };

async function listingSummary(apartmentId: string | null): Promise<string | null> {
  if (!apartmentId) return null;
  const { data, error } = await supabase
    .from("public_listings")
    .select("id, title, public_slug")
    .eq("id", apartmentId)
    .maybeSingle();
  if (error || !data) return apartmentId;
  const path = apartmentPath({
    id: String(data.id),
    title: String(data.title ?? ""),
    public_slug: (data.public_slug as string | null) ?? null,
  });
  return `${data.title}\n${absoluteUrl(path)}\nID: ${apartmentId}`;
}

export async function createLead(input: LeadInput): Promise<LeadResult> {
  const channel = input.channel ?? "website";
  const apartmentId = input.apartment_id ?? null;
  const areaId = input.area_id ?? null;
  const { email, whatsapp, zalo, budget_range, move_date, length_of_stay, preferred_area } = input;

  // The form preselects WhatsApp, so someone who left only an email or only a number gets that instead.
  const preferred_contact = !email
    ? "whatsapp"
    : input.preferred_contact === "whatsapp" && !whatsapp
      ? "email"
      : input.preferred_contact;
  const contact = email ?? `WhatsApp ${whatsapp}`;

  // Set here (not by the database) so the auto-reply can log itself against this lead.
  const leadId = crypto.randomUUID();
  const lead = {
    id: leadId,
    budget_range: budget_range || null,
    move_date: move_date || null,
    length_of_stay: length_of_stay || null,
    preferred_area: preferred_area || null,
    whatsapp: whatsapp || null,
    zalo: zalo || null,
    preferred_contact: preferred_contact || null,
    email,
    apartment_id: apartmentId,
    area_id: areaId,
    source: input.came_from || channel,
  };

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    let { error } = await supabase.from("leads").insert({ ...lead, notes: input.notes || null });
    if (refusedByLimit(error)) return { ok: false, error: TOO_MANY.en, tooMany: true };
    // Never lose a lead over the optional notes column.
    if (error) ({ error } = await supabase.from("leads").insert(lead));
    if (error && (apartmentId || areaId)) {
      const { apartment_id: _a, area_id: _b, zalo: _z, preferred_contact: _p, ...legacyLead } = lead;
      const retry = await supabase.from("leads").insert(legacyLead);
      error = retry.error;
    }
    if (error) {
      console.error("Supabase lead insert error:", error);
      return {
        ok: false,
        error: WHATSAPP_URL
          ? "Failed to save. Please try again or message us on WhatsApp."
          : "Failed to save. Please try again.",
      };
    }
  }

  const listingLine = await listingSummary(apartmentId);

  if (resend && LEAD_NOTIFY_EMAIL && process.env.RESEND_API_KEY) {
    try {
      const prefix = channel === "ai_agent" ? "[AI agent] " : "";
      await resend.emails.send({
        from: RESEND_FROM_EMAIL,
        replyTo: RESEND_REPLY_TO_EMAIL,
        to: LEAD_NOTIFY_EMAIL,
        subject: apartmentId
          ? `${prefix}Listing inquiry: ${contact}`
          : `${prefix}New lead: ${contact} – ${budget_range || "no budget"} – ${move_date || "no date"}`,
        text: [
          channel === "ai_agent"
            ? `Submitted by an AI assistant${input.agent_name ? ` (${input.agent_name})` : ""} on behalf of the renter, who confirmed consent.`
            : null,
          email
            ? `Email: ${email}`
            : `No email, so no automatic reply went out. Write to them on WhatsApp: https://wa.me/${whatsapp?.replace(/\D/g, "")}`,
          whatsapp ? `WhatsApp: ${whatsapp}` : null,
          zalo ? `Zalo: ${zalo}` : null,
          preferred_contact ? `Preferred contact: ${preferred_contact}` : null,
          `Budget: ${budget_range || "—"}`,
          `Move date: ${move_date || "—"}`,
          `Length of stay: ${length_of_stay || "—"}`,
          preferred_area ? `Area: ${preferred_area}` : null,
          listingLine ? `Listing:\n${listingLine}` : null,
          !listingLine && areaId ? `Area id: ${areaId}` : null,
          input.notes ? `Notes:\n${input.notes}` : null,
          input.came_from ? `Came from: ${input.came_from}` : null,
        ]
          .filter(Boolean)
          .join("\n"),
      });
    } catch (e) {
      console.error("Resend notification error:", e);
    }
  }

  // Same email the admin lead page suggests, sent to whoever made the request. Not again and again to one address.
  const mayReply = email ? await supabase.rpc("lead_auto_reply_allowed", { p_lead: leadId }) : null;
  if (mayReply?.error) console.error("lead_auto_reply_allowed:", mayReply.error.message);
  if (email && mayReply?.data === true) {
    await sendLeadAutoReply({
      id: leadId,
      email,
      budget_range: budget_range || null,
      move_date: move_date || null,
      length_of_stay: length_of_stay || null,
      preferred_area: preferred_area || null,
      apartment_id: apartmentId,
      area_id: areaId,
    });
  }

  // Tell the realtor who owns the listing, right away. If this fails, the daily job in the partner app sends it.
  const partnerUrl = process.env.NEXT_PUBLIC_PARTNER_URL?.replace(/\/$/, "");
  if (apartmentId && partnerUrl) {
    try {
      const res = await fetch(`${partnerUrl}/api/lead-alert`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lead: leadId }),
        redirect: "manual",
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) console.error("Partner lead alert failed:", res.status);
    } catch (e) {
      console.error("Partner lead alert failed:", e);
    }
  }

  await captureServer("lead_submitted_server", {
    budget_range: budget_range || null,
    length_of_stay: length_of_stay || null,
    preferred_area: preferred_area || null,
    has_move_date: !!move_date,
    has_email: !!email,
    has_whatsapp: !!whatsapp,
    has_zalo: !!zalo,
    preferred_contact: preferred_contact || null,
    has_apartment_id: !!apartmentId,
    has_area_id: !!areaId,
    has_notes: !!input.notes,
    came_from: input.came_from || null,
    agent_name: input.agent_name || null,
    source: channel === "ai_agent" ? "ai_agent" : apartmentId ? "listing_inquiry" : "website",
  });

  return { ok: true };
}
