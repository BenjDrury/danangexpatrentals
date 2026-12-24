import type { SupabaseClient } from "@supabase/supabase-js";
import { LEAD_NOTIFY_EMAIL } from "backend";
import { after } from "next/server";
import { listingPriceLabel, type Apartment } from "types";
import { sendTransactionalEmail } from "@/lib/email/resend";

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Imported listings can have a whole Facebook post as their title. */
function shortTitle(title: string): string {
  const clean = title.replace(/\s+/g, " ").trim();
  return clean.length <= 70 ? clean : `${clean.slice(0, 70).replace(/\s+\S*$/, "")}…`;
}

export function renderApprovalRequest(input: { title: string; companyName: string; price: string; approvalsUrl: string }) {
  const title = shortTitle(input.title);
  const intro = `${input.companyName} wants to set a listing live. Renters see it once you approve it.`;
  return {
    subject: `Approve a listing: ${title}`,
    text: [intro, "", title, input.price, "", `Approve or reject it: ${input.approvalsUrl}`].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;color:#2b2b2b;max-width:520px">
<p style="font-size:16px">${esc(intro)}</p>
<p style="border-left:3px solid #2f6f7e;padding-left:12px"><strong>${esc(title)}</strong><br>${esc(input.price)}</p>
<p style="margin-top:20px"><a href="${esc(input.approvalsUrl)}" style="display:inline-block;background:#2f6f7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Approve or reject it</a></p>
</div>`,
  };
}

/**
 * Tells the admin that a listing is waiting for approval. Reads it as whoever asked, and sends after the
 * response, so a slow or failed email never holds up the request.
 */
export async function queueApprovalRequestEmail(supabase: SupabaseClient, listingId: string): Promise<void> {
  const { data, error } = await supabase
    .from("apartments")
    .select("*, estate_companies ( name )")
    .eq("id", listingId)
    .maybeSingle();
  if (error || !data) return console.error("approval request email: listing not found", listingId, error?.message);
  const company = (Array.isArray(data.estate_companies) ? data.estate_companies[0] : data.estate_companies) as
    | { name: string | null }
    | null;
  const appUrl = (process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com").replace(/\/$/, "");
  const email = renderApprovalRequest({
    title: data.title as string,
    companyName: company?.name || "A realtor",
    price: listingPriceLabel(data as unknown as Apartment),
    approvalsUrl: `${appUrl}/admin/approvals`,
  });
  after(async () => {
    const result = await sendTransactionalEmail({ to: LEAD_NOTIFY_EMAIL, ...email }).catch((e) => ({ error: String(e) }));
    if (result.error) console.error("approval request email failed", listingId, result.error);
  });
}
