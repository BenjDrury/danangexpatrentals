import { viewingWhen, type ChatViewing, type ViewingEvent } from "types";
import { getCompanyEmail, pickAlertEmail } from "@/lib/data/leads";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { renterPageUrl } from "@/lib/renter-login";
import { getServiceRoleClient } from "@/lib/supabase/server";

/** Someone with the chat open has read the message by then, and gets no email. */
const WAIT_MS = 20_000;

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Email = { subject: string; intro: string; quote: string; button: string; url: string; note: string; stop?: { label: string; url: string } };

function render(e: Email) {
  return {
    subject: e.subject,
    text: [e.intro, "", e.quote, "", `${e.button}: ${e.url}`, "", e.note, "", "Benji", ...(e.stop ? ["", `${e.stop.label}: ${e.stop.url}`] : [])].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;color:#2b2b2b;max-width:520px">
<p style="margin:0 0 16px;font-size:16px">${esc(e.intro)}</p>
<p style="margin:0 0 16px;padding:12px 14px;background:#f1ebe2;border-radius:8px;white-space:pre-wrap">${esc(e.quote)}</p>
<p style="margin:20px 0"><a href="${esc(e.url)}" style="display:inline-block;background:#2f6f7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">${esc(e.button)}</a></p>
<p style="color:#666;font-size:13px">${esc(e.note)}</p>
<p>Benji</p>
${e.stop ? `<p style="font-size:12px;color:#777"><a href="${esc(e.stop.url)}" style="color:#777">${esc(e.stop.label)}</a></p>` : ""}
</div>`,
  };
}

function realtorSubject(event: ViewingEvent | null, vi: boolean): { subject: string; intro: string } {
  if (event === "confirm") return vi ? { subject: "Khách đã xác nhận lịch xem nhà", intro: "Khách thuê đã xác nhận lịch xem nhà. Bạn có thể thêm vào lịch trong Partner Studio." } : { subject: "A renter confirmed a viewing", intro: "A renter confirmed a viewing. You can add it to your calendar in Partner Studio." };
  if (event === "decline") return vi ? { subject: "Khách không xem nhà được vào các giờ này", intro: "Khách thuê không đến được vào các giờ bạn đề xuất. Bạn có thể đề xuất giờ khác." } : { subject: "Your viewing times do not work for the renter", intro: "The renter cannot make the times you suggested. You can suggest others." };
  if (event === "cancel") return vi ? { subject: "Khách đã hủy lịch xem nhà", intro: "Khách thuê đã hủy lịch xem nhà này." } : { subject: "A renter cancelled a viewing", intro: "The renter cancelled this viewing." };
  return vi ? { subject: "Khách thuê vừa nhắn cho bạn", intro: "Bạn có tin nhắn mới từ một khách thuê trong Partner Studio." } : { subject: "A renter wrote to you", intro: "You have a new message from a renter in Partner Studio." };
}

/** The home, the time or times, and the place, one per line. */
function viewingLines(v: Pick<ChatViewing, "times" | "chosen" | "place">, home: string, vi: boolean): string {
  const times = (v.chosen ? [v.chosen] : v.times).map((x) => `${viewingWhen(x, vi)} (${vi ? "giờ Đà Nẵng" : "Da Nang time"})`);
  return [home, ...times, v.place].filter(Boolean).join("\n");
}

/**
 * The email to a renter. `home` is the one they asked about when this message answers their request, `first` is true
 * when they have never written to this realtor. It says nothing about what the realtor can see, as that differs.
 */
export function renterChatEmail(m: { company: string; quote: string; url: string; stopUrl: string; first: boolean; request: { home: string | null } | null; viewing?: ViewingEvent | null }) {
  const home = m.request?.home ?? "";
  const about = home ? ` about "${home}"` : "";
  const name = home.length > 60 ? ` about "${home.slice(0, 59).trimEnd()}…"` : about;
  const suggests = m.viewing === "offer";
  return render({
    subject: suggests ? `${m.company} suggested times for a viewing` : m.viewing === "cancel" ? `${m.company} cancelled a viewing` : m.request ? `${m.company} answered your request${name}` : `${m.company} wrote to you about a home in Da Nang`,
    intro: m.request
      ? `You sent a request${about} on Da Nang Expat Rentals. ${m.company} answered:`
      : m.first
        ? `${m.company}, a realtor on Da Nang Expat Rentals, saw what you're looking for and wrote to you. They see your search, not your contact details.`
        : suggests
          ? `${m.company} suggested times to show you a home. Pick one in the chat, or say that none work:`
          : m.viewing === "cancel"
            ? `${m.company} cancelled this viewing:`
            : `${m.company} wrote to you on Da Nang Expat Rentals:`,
    quote: m.quote,
    button: suggests ? "Pick a time" : `Reply to ${m.company}`,
    url: m.url,
    note: "The button opens your chat with the realtor. You need no password, and you can reply without sharing your email or phone number. Please reply there: the realtor does not get replies to this email. The button signs you in for 1 hour after we sent this; after that we email you a new link.",
    stop: { label: "Stop messages from realtors", url: m.stopUrl },
  });
}

/**
 * Emails the other side of a chat when a message stays unread. The database decides (chat_claim_email): one email
 * per unread batch, at most one a day while nobody reads it. Never throws.
 */
export async function emailAboutMessage(messageId: string): Promise<void> {
  try {
    const service = getServiceRoleClient();
    if (!service) return;
    await new Promise((done) => setTimeout(done, WAIT_MS));
    const { data: claim, error } = await service
      .rpc("chat_claim_email", { p_message: messageId })
      .maybeSingle<{ chat_id: string; recipient: "renter" | "realtor" }>();
    if (error) return console.error("chat email claim:", error.message);
    if (!claim) return;

    const [{ data: chat }, { data: message }] = await Promise.all([
      service.from("chats").select("renter_email, estate_company_id, stop_token, renter_last_wrote_at, estate_companies ( name )").eq("id", claim.chat_id).single(),
      service.from("chat_messages").select("body, created_at, viewing_event, chat_viewings ( times, chosen, place, apartments ( title ) ), apartments ( title )").eq("id", messageId).single(),
    ]);
    if (!chat || !message) return;
    const company = ([chat.estate_companies].flat()[0] as { name: string } | undefined)?.name ?? "A realtor";
    const home = ([message.apartments].flat()[0] as { title: string } | undefined)?.title ?? "";
    const viewing = [message.chat_viewings].flat()[0] as unknown as (Pick<ChatViewing, "times" | "chosen" | "place"> & { apartments: { title: string } | null }) | undefined;
    const event = viewing ? (message.viewing_event as ViewingEvent | null) : null;
    const body = viewing && event ? viewingLines(viewing, viewing.apartments?.title ?? home, false) : (message.body as string) || home;
    const quote = body.length > 500 ? `${body.slice(0, 499)}…` : body;
    const studio = (process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com").replace(/\/$/, "");

    if (claim.recipient === "renter") {
      const email = chat.renter_email as string;
      // What the renter sent last before this: a request from the form (it has a lead), or a message in the chat.
      const { data: before } = await service
        .from("chat_messages")
        .select("lead_id, apartments ( title )")
        .eq("chat_id", claim.chat_id)
        .eq("sender", "renter")
        .lte("created_at", message.created_at as string)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const asked = ([before?.apartments].flat()[0] as { title: string } | undefined)?.title?.trim() || null;
      const sent = await sendTransactionalEmail({
        to: email,
        ...renterChatEmail({
          company,
          quote,
          url: await renterPageUrl(email, `/messages/${claim.chat_id}`),
          stopUrl: `${studio}/chat/stop?token=${chat.stop_token}`,
          first: !chat.renter_last_wrote_at,
          viewing: event,
          request: before?.lead_id ? { home: asked } : null,
        }),
      });
      if (sent.error) console.error("chat email to renter:", sent.error);
      return;
    }

    const companyId = chat.estate_company_id as string;
    const { data: people } = await service.from("profiles").select("id, contact_email").eq("role", "partner").eq("estate_company_id", companyId);
    const ids = (people ?? []).map((p) => p.id as string);
    if (!ids.length) return;
    const [{ data: prefs }, { data: reminders }] = await Promise.all([
      service.from("partner_lead_alerts").select("user_id, email, locale, notify_own").in("user_id", ids),
      service.from("task_reminders").select("user_id, email").in("user_id", ids),
    ]);
    const done = new Set<string>();
    for (const person of people ?? []) {
      const pref = prefs?.find((p) => p.user_id === person.id);
      if (pref?.notify_own === false) continue;
      const { data: login } = await service.auth.admin.getUserById(person.id as string);
      const to = pickAlertEmail({
        chosen: (pref?.email as string | null) || (reminders?.find((r) => r.user_id === person.id)?.email as string | undefined) || null,
        contactEmail: person.contact_email as string | null,
        loginEmail: login?.user?.email,
        companyEmail: login?.user?.last_sign_in_at ? await getCompanyEmail(companyId) : null,
      });
      if (!to || done.has(to)) continue;
      done.add(to);
      const url = `${studio}/chats/${claim.chat_id}`;
      const vi = pref?.locale === "vi";
      const sent = await sendTransactionalEmail({
        to,
        ...render(
          vi
            ? { ...realtorSubject(event, true), quote: viewing && event ? viewingLines(viewing, viewing.apartments?.title ?? home, true) : quote, button: "Đọc và trả lời", url, note: "Hãy trả lời trong Partner Studio: khách không nhận được thư trả lời email này. Bạn có thể tắt email về khách trong mục Khách tìm nhà." }
            : { ...realtorSubject(event, false), quote, button: "Read and reply", url, note: "Please reply in Partner Studio: the renter does not get replies to this email. You can turn off emails about renters under Requests." },
        ),
      });
      if (sent.error) console.error("chat email to realtor:", sent.error);
    }
  } catch (e) {
    console.error("chat email failed:", e);
  }
}
