import { Resend } from "resend";
import { RESEND_FROM_EMAIL, RESEND_REPLY_TO_EMAIL } from "backend";
import { supabase } from "@/lib/supabase";
import {
  buildLeadOutreach,
  type Lead,
  type OutreachApartment,
  type OutreachArea,
} from "@/lib/lead-outreach";

const APARTMENT_COLUMNS =
  "id, area_id, title, price, price_display, public_slug, created_at, status, main_image, bedrooms";

function toApartment(row: Record<string, unknown>): OutreachApartment {
  return {
    id: String(row.id),
    area_id: String(row.area_id ?? ""),
    title: String(row.title ?? "Apartment"),
    price: typeof row.price === "number" ? row.price : Number(row.price) || 0,
    price_display: String(row.price_display ?? ""),
    public_slug: (row.public_slug as string | null) ?? null,
    created_at: String(row.created_at ?? ""),
    status: (row.status as string | null) ?? null,
    main_image: String(row.main_image ?? ""),
    bedrooms: typeof row.bedrooms === "number" ? row.bedrooms : null,
  };
}

/**
 * Sends the same email the admin lead page suggests (buildLeadOutreach) to the person who
 * made the request, and logs it in the lead's history. Never throws: a failed auto-reply must
 * not lose the lead.
 */
export async function sendLeadAutoReply(lead: Lead & { email: string }): Promise<void> {
  try {
    const key = process.env.RESEND_API_KEY?.trim();
    const to = lead.email.trim();
    if (!key || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return;
    // Placeholder login addresses for WhatsApp-only accounts have no mailbox.
    if (to.toLowerCase().endsWith("@wa.danangexpatrentals.com")) return;

    const [apartmentsRes, areasRes] = await Promise.all([
      lead.apartment_id
        ? supabase.from("apartments").select(APARTMENT_COLUMNS).eq("id", lead.apartment_id)
        : supabase
            .from("apartments")
            .select(APARTMENT_COLUMNS)
            .or("status.is.null,status.eq.available")
            .order("created_at", { ascending: false })
            .limit(300),
      supabase.from("areas").select("id, name").order("id"),
    ]);
    const apartments = (apartmentsRes.data ?? []).map((r) => toApartment(r as Record<string, unknown>));
    const areas = (areasRes.data ?? []) as OutreachArea[];

    const draft = buildLeadOutreach(lead, apartments, areas);
    const { error } = await new Resend(key).emails.send({
      from: RESEND_FROM_EMAIL,
      replyTo: RESEND_REPLY_TO_EMAIL,
      to,
      subject: draft.subject,
      text: draft.body,
      html: draft.html,
    });
    if (error) {
      console.error("Lead auto-reply error:", error);
      return;
    }
    const { error: logError } = await supabase.rpc("log_lead_auto_email", {
      p_lead_id: lead.id,
      p_subject: draft.subject,
      p_body: draft.body,
    });
    if (logError) console.error("Lead auto-reply log error:", logError);
  } catch (e) {
    console.error("Lead auto-reply failed:", e);
  }
}
