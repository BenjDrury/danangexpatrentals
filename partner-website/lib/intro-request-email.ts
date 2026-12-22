import { LEAD_NOTIFY_EMAIL } from "backend";
import type { AreaRequest } from "@/lib/area-requests";
import { sendTransactionalEmail } from "@/lib/email/resend";

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Tells the admin that a realtor wants to meet a renter. Never sent to the realtor: it has the renter's contact. */
export async function sendIntroRequestEmail(input: {
  companyId: string;
  companyName: string;
  renter: { email: string | null; whatsapp: string | null; zalo: string | null };
  request: AreaRequest;
}): Promise<{ error?: string }> {
  const { request, renter } = input;
  const adminUrl = (process.env.NEXT_PUBLIC_ADMIN_URL || "https://admin.danangexpatrentals.com").replace(/\/$/, "");
  const siteUrl = `${adminUrl}/inbox?t=${encodeURIComponent(`c:${input.companyId}`)}`;
  const intro = `${input.companyName} wants to be introduced to a renter. They cannot see who the renter is.`;
  const lines = [
    `Renter: ${[renter.email, renter.whatsapp && `WhatsApp ${renter.whatsapp}`, renter.zalo && `Zalo ${renter.zalo}`].filter(Boolean).join(", ") || "no contact details"}`,
    request.areas.length ? `Area: ${request.areas.join(", ")}` : null,
    request.wanted && `Looking for: ${request.wanted}`,
    request.budget && `Budget: ${request.budget}`,
    request.moveDate && `Moving in: ${request.moveDate}`,
    request.stay && `Stay: ${request.stay}`,
    request.listings.length ? `Their listing: ${request.listings.map((l) => l.title).join(", ")}` : null,
  ].filter((x): x is string => !!x);
  return sendTransactionalEmail({
    to: LEAD_NOTIFY_EMAIL,
    subject: `${input.companyName} requested a renter`,
    text: [intro, "", ...lines.map((l) => `- ${l}`), "", `Open the chat: ${siteUrl}`].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;color:#2b2b2b;max-width:520px">
<p style="font-size:16px">${esc(intro)}</p>
<ul style="padding-left:18px">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
<p style="margin-top:20px"><a href="${esc(siteUrl)}" style="display:inline-block;background:#2f6f7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Open the chat</a></p>
</div>`,
  });
}
