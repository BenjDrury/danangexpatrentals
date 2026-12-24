import { LEAD_NOTIFY_EMAIL } from "backend";
import { sendTransactionalEmail } from "@/lib/email/resend";

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Tells the admin that a realtor sent feedback. The console logs stay on the admin page. */
export async function sendFeedbackEmail(input: { from: string; message: string; pagePath: string }): Promise<{ error?: string }> {
  const adminUrl = `${(process.env.NEXT_PUBLIC_ADMIN_URL || "https://admin.danangexpatrentals.com").replace(/\/$/, "")}/feedback`;
  return sendTransactionalEmail({
    to: LEAD_NOTIFY_EMAIL,
    subject: `Partner Studio feedback from ${input.from}`,
    text: [`${input.from} sent feedback from ${input.pagePath}:`, "", input.message, "", `Open it: ${adminUrl}`].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;color:#2b2b2b;max-width:520px">
<p style="font-size:16px">${esc(input.from)} sent feedback from ${esc(input.pagePath)}:</p>
<p style="white-space:pre-wrap;border-left:3px solid #2f6f7e;padding-left:12px">${esc(input.message)}</p>
<p style="margin-top:20px"><a href="${esc(adminUrl)}" style="display:inline-block;background:#2f6f7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Open it</a></p>
</div>`,
  });
}
