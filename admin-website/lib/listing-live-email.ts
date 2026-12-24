import { apartmentSlugUrl } from "@/lib/apartment-slug";
import { requireAdmin } from "@/lib/auth";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { getServiceRoleClient } from "@/lib/supabase/server";
import { isWhatsAppLoginEmail } from "@/lib/whatsapp-account";

// Keep in sync with partner-website/lib/listing-live-email.ts, which sends the same email when a listing is
// approved in Partner Studio.
const VALIDITY_STALE_DAYS = 30;

/** The first real address: never the placeholder of a WhatsApp login. Same order as the partner app. */
function pickEmail(candidates: (string | null | undefined)[]): string | null {
  for (const c of candidates) {
    const email = c?.trim().toLowerCase();
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !isWhatsAppLoginEmail(email)) return email;
  }
  return null;
}

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Imported listings can have a whole Facebook post as their title. */
function shortTitle(title: string): string {
  const clean = title.replace(/\*+/g, "").replace(/\s+/g, " ").trim();
  if (clean.length <= 70) return clean;
  return `${clean.slice(0, 70).replace(/\s+\S*$/, "")}…`;
}

const COPY = {
  en: {
    subject: (title: string) => `Your listing is live: ${title}`,
    intro: (title: string) => `We approved your listing "${title}". Renters can now see it on our site.`,
    stays: `It stays on the site for ${VALIDITY_STALE_DAYS} days. Confirm in Partner Studio that the home is still free to keep it there longer.`,
    view: "See your listing",
    manage: "Edit it or post it on Facebook",
  },
  vi: {
    subject: (title: string) => `Tin của bạn đã được đăng: ${title}`,
    intro: (title: string) => `Chúng tôi đã duyệt tin "${title}" của bạn. Khách thuê đã có thể xem tin trên trang web.`,
    stays: `Tin được hiển thị trong ${VALIDITY_STALE_DAYS} ngày. Hãy xác nhận nhà còn trống trong Partner Studio để tin được hiển thị lâu hơn.`,
    view: "Xem tin của bạn",
    manage: "Sửa tin hoặc đăng lên Facebook",
  },
};

export function renderListingLive(input: { title: string; locale: string; publicUrl: string; studioUrl: string }) {
  const c = input.locale === "en" ? COPY.en : COPY.vi;
  const title = shortTitle(input.title);
  return {
    subject: c.subject(title),
    text: [c.intro(title), "", c.stays, "", `${c.view}: ${input.publicUrl}`, `${c.manage}: ${input.studioUrl}`, "", "Benji"].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;color:#2b2b2b;max-width:520px">
<p style="margin:0 0 12px;font-size:16px">${esc(c.intro(title))}</p>
<p style="margin:0 0 16px">${esc(c.stays)}</p>
<p style="margin-top:20px"><a href="${esc(input.publicUrl)}" style="display:inline-block;background:#2f6f7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">${esc(c.view)}</a></p>
<p><a href="${esc(input.studioUrl)}" style="color:#2f6f7e">${esc(c.manage)}</a></p>
<p>Benji</p>
</div>`,
  };
}

/**
 * Tells the realtor that the listing they sent for review was approved. Goes to everyone in the company who
 * has signed in, at the address and in the language of their other emails. Not a setting: it answers
 * something they sent us.
 */
export async function sendListingLiveEmail(listingId: string, companyId: string): Promise<void> {
  if (!(await requireAdmin())) return;
  const service = getServiceRoleClient();
  if (!service) return console.error("listing live email: missing service role");
  const [{ data: listing }, { data: people }, { data: company }] = await Promise.all([
    service.from("apartments").select("title, public_slug").eq("id", listingId).maybeSingle(),
    service.from("profiles").select("id, contact_email").eq("role", "partner").eq("estate_company_id", companyId),
    service.from("estate_companies").select("contact_email").eq("id", companyId).maybeSingle(),
  ]);
  if (!listing || !people?.length) return;

  const ids = people.map((p) => p.id as string);
  const [{ data: alerts }, { data: reminders }] = await Promise.all([
    service.from("partner_lead_alerts").select("user_id, email, locale").in("user_id", ids),
    service.from("task_reminders").select("user_id, email, locale").in("user_id", ids),
  ]);
  const appUrl = (process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com").replace(/\/$/, "");
  const sentTo = new Set<string>();

  for (const person of people) {
    const { data: auth } = await service.auth.admin.getUserById(person.id as string);
    if (!auth?.user?.last_sign_in_at) continue;
    const alert = alerts?.find((r) => r.user_id === person.id);
    const reminder = reminders?.find((r) => r.user_id === person.id);
    const to = pickEmail([
      (alert?.email as string | null) || (reminder?.email as string | null),
      person.contact_email as string | null,
      auth.user.email,
      company?.contact_email as string | null,
    ]);
    if (!to || sentTo.has(to)) continue;
    sentTo.add(to);

    const result = await sendTransactionalEmail({
      to,
      ...renderListingLive({
        title: listing.title as string,
        locale: (alert?.locale ?? reminder?.locale ?? "vi") as string,
        publicUrl: apartmentSlugUrl({
          id: listingId,
          title: listing.title as string,
          public_slug: listing.public_slug as string | null,
        }),
        studioUrl: `${appUrl}/listings/${listingId}`,
      }),
    });
    if (result.error) console.error("listing live email failed", listingId, result.error);
  }
}
