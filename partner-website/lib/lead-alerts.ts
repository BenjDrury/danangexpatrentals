import { groupAreaRequests } from "@/lib/area-requests";
import { getCompanyEmail, getLeadsForCompany, pickAlertEmail, type PartnerLead } from "@/lib/data/leads";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { captureForUser } from "@/lib/analytics-server";
import { getServiceRoleClient } from "@/lib/supabase/server";

const MAX_AGE_DAYS = 14;
const INSTANT_MAX_AGE_HOURS = 24;

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const COPY = {
  en: {
    ownIntro: (title: string) =>
      `Someone is interested in your listing "${title}". You can reply to them in Partner Studio.`,
    ownAsk: "Please reply to them soon: tell them if the home is free, and when they could view it in person or by video.",
    similarIntro: (n: number) =>
      n === 1 ? "1 person is looking in an area where you have a listing." : `${n} people are looking in areas where you have listings.`,
    similarAsk: "If one of your apartments fits, open the request and write to them in the chat.",
    area: "Area", budget: "Budget", moving: "Moving in", stay: "Stay", wanted: "Looking for",
    open: "Open the request", stop: "Stop these emails",
    subjectOwn: (title: string) => `Someone is interested in "${title}"`,
    subjectSimilar: (n: number) => (n === 1 ? "A new request near your listing" : `${n} new requests near your listings`),
  },
  vi: {
    ownIntro: (title: string) =>
      `Có khách quan tâm đến tin "${title}" của bạn. Bạn có thể trả lời khách trong Partner Studio.`,
    ownAsk: "Hãy trả lời khách sớm: nhà còn trống không, và khi nào có thể xem trực tiếp hoặc qua video.",
    similarIntro: (n: number) =>
      n === 1 ? "Có 1 khách đang tìm ở khu vực bạn có tin đăng." : `Có ${n} khách đang tìm ở các khu vực bạn có tin đăng.`,
    similarAsk: "Nếu căn hộ của bạn phù hợp, hãy mở yêu cầu và nhắn cho khách trong mục Tin nhắn.",
    area: "Khu vực", budget: "Ngân sách", moving: "Dọn vào", stay: "Thời gian ở", wanted: "Nhu cầu",
    open: "Mở yêu cầu", stop: "Tắt các email này",
    subjectOwn: (title: string) => `Có khách quan tâm đến "${title}"`,
    subjectSimilar: (n: number) => `${n} yêu cầu mới gần tin đăng của bạn`,
  },
};

type Details = Pick<PartnerLead, "kind" | "areaName" | "wanted" | "budget" | "moveDate" | "stay">;

function detailLines(lead: Details, c: (typeof COPY)["en"]): string[] {
  return [
    lead.areaName && `${c.area}: ${lead.areaName}`,
    lead.wanted && lead.kind === "similar" && `${c.wanted}: ${lead.wanted}`,
    lead.budget && `${c.budget}: ${lead.budget}`,
    lead.moveDate && `${c.moving}: ${lead.moveDate}`,
    lead.stay && `${c.stay}: ${lead.stay}`,
  ].filter((x): x is string => !!x);
}

export function renderLeadAlert(input: {
  own: PartnerLead[];
  similar: PartnerLead[];
  locale: string;
  leadsUrl: string;
  unsubscribeUrl: string;
}): { subject: string; text: string; html: string } {
  const c = input.locale === "vi" ? COPY.vi : COPY.en;
  const people = groupAreaRequests(input.similar);
  const text: string[] = [];
  const html: string[] = [];

  for (const lead of input.own) {
    const title = lead.apartment?.title ?? "";
    const lines = detailLines(lead, c);
    text.push(c.ownIntro(title), ...lines.map((l) => `- ${l}`), "", c.ownAsk, "");
    html.push(
      `<p style="margin:0 0 8px;font-size:16px">${esc(c.ownIntro(title))}</p>`,
      `<ul style="margin:0 0 8px;padding-left:18px">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`,
      `<p style="margin:0 0 16px">${esc(c.ownAsk)}</p>`,
    );
  }
  if (people.length) {
    text.push(c.similarIntro(people.length));
    html.push(`<p style="margin:0 0 8px;font-size:16px">${esc(c.similarIntro(people.length))}</p>`);
    const items = people.map((p) =>
      detailLines({ ...p, kind: "similar", areaName: p.areas.join(", ") || null }, c).join(" · "),
    );
    text.push(...items.map((l) => `- ${l}`), "", c.similarAsk, "");
    html.push(
      `<ul style="margin:0 0 8px;padding-left:18px">${items.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`,
      `<p style="margin:0 0 16px">${esc(c.similarAsk)}</p>`,
    );
  }

  const subject = input.own.length
    ? c.subjectOwn(input.own[0].apartment?.title ?? "")
    : c.subjectSimilar(people.length);
  return {
    subject,
    text: [...text, `${c.open}: ${input.leadsUrl}`, "", "Benji", "", `${c.stop}: ${input.unsubscribeUrl}`].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;color:#2b2b2b;max-width:520px">
${html.join("\n")}
<p style="margin-top:20px"><a href="${esc(input.leadsUrl)}" style="display:inline-block;background:#2f6f7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">${esc(c.open)}</a></p>
<p>Benji</p>
<p style="font-size:12px;color:#777"><a href="${esc(input.unsubscribeUrl)}" style="color:#777">${esc(c.stop)}</a></p>
</div>`,
  };
}

/**
 * Emails each partner once per lead. `kinds` says what may go out now: the instant trigger sends only
 * "own" for one new lead; the daily job sends both. Skips anyone who turned that kind off, anyone
 * without a real email, and anything older than two weeks.
 */
export async function runLeadAlerts(opts: { kinds: ("own" | "similar")[]; leadId?: string }) {
  const service = getServiceRoleClient();
  if (!service) return { sent: 0, failed: 0, skipped: 0, error: "Missing service role" };
  const appUrl = (process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com").replace(/\/$/, "");

  let companyId: string | null = null;
  if (opts.leadId) {
    // One new request: only the realtor of the listing it is about.
    const { data: lead } = await service
      .from("leads")
      .select("apartment_id")
      .eq("id", opts.leadId)
      .gte("created_at", new Date(Date.now() - INSTANT_MAX_AGE_HOURS * 3600 * 1000).toISOString())
      .maybeSingle();
    if (lead?.apartment_id) {
      const { data: home } = await service.from("apartments").select("estate_company_id").eq("id", lead.apartment_id).maybeSingle();
      companyId = (home?.estate_company_id as string | null) ?? null;
    }
    if (!companyId) return { sent: 0, failed: 0, skipped: 0 };
  }

  let profileQuery = service
    .from("profiles")
    .select("id, estate_company_id, contact_email")
    .eq("role", "partner")
    .not("estate_company_id", "is", null);
  if (companyId) profileQuery = profileQuery.eq("estate_company_id", companyId);
  const { data: profiles } = await profileQuery;
  const people = (profiles ?? []) as { id: string; estate_company_id: string; contact_email: string | null }[];
  if (!people.length) return { sent: 0, failed: 0, skipped: 0 };

  const ids = people.map((p) => p.id);
  const [{ data: prefRows }, { data: doneRows }, { data: reminderRows }] = await Promise.all([
    service.from("partner_lead_alerts").select("user_id, email, locale, notify_own, notify_similar, only_fitting, unsubscribe_token").in("user_id", ids),
    service.from("partner_lead_notified").select("user_id, lead_id, kind").in("user_id", ids),
    service.from("task_reminders").select("user_id, email").in("user_id", ids),
  ]);
  const prefs = new Map((prefRows ?? []).map((r) => [r.user_id as string, r]));
  const done = new Set((doneRows ?? []).map((r) => `${r.user_id}:${r.lead_id}:${r.kind}`));
  /** Settings show one address for all emails, so one typed for reminders counts here too. */
  const reminderEmail = new Map((reminderRows ?? []).map((r) => [r.user_id as string, r.email as string]));
  const cutoff = Date.now() - MAX_AGE_DAYS * 24 * 3600 * 1000;

  const byCompany = new Map<string, PartnerLead[]>();
  let sent = 0, failed = 0, skipped = 0;

  for (const person of people) {
    const pref = prefs.get(person.id);
    const wantOwn = (pref?.notify_own ?? true) && opts.kinds.includes("own");
    const wantSimilar = (pref?.notify_similar ?? true) && opts.kinds.includes("similar");
    if (!wantOwn && !wantSimilar) { skipped++; continue; }

    if (!byCompany.has(person.estate_company_id)) {
      byCompany.set(person.estate_company_id, await getLeadsForCompany(person.estate_company_id));
    }
    const fresh = (byCompany.get(person.estate_company_id) ?? []).filter(
      (l) =>
        !l.closed &&
        !l.introRequestedAt &&
        new Date(l.createdAt).getTime() >= cutoff &&
        (!opts.leadId || l.id === opts.leadId) &&
        !done.has(`${person.id}:${l.id}:${l.kind}`) &&
        (l.kind === "own" ? wantOwn : wantSimilar) &&
        !(pref?.only_fitting && l.fit.level === "poor"),
    );
    if (!fresh.length) continue;

    const { data: authUser } = await service.auth.admin.getUserById(person.id);
    const to = pickAlertEmail({
      chosen: (pref?.email as string | null) || reminderEmail.get(person.id) || null,
      contactEmail: person.contact_email,
      loginEmail: authUser?.user?.email,
      companyEmail: authUser?.user?.last_sign_in_at ? await getCompanyEmail(person.estate_company_id) : null,
    });
    if (!to) { skipped++; continue; }

    let token = pref?.unsubscribe_token as string | undefined;
    if (!token) {
      const { data: created } = await service
        .from("partner_lead_alerts")
        .upsert({ user_id: person.id }, { onConflict: "user_id" })
        .select("unsubscribe_token")
        .single();
      token = created?.unsubscribe_token as string | undefined;
    }

    const message = renderLeadAlert({
      own: fresh.filter((l) => l.kind === "own"),
      similar: fresh.filter((l) => l.kind === "similar"),
      locale: (pref?.locale as string) ?? "en",
      // Whoever asked about their homes is in Messages, open requests have their own page.
      leadsUrl: `${appUrl}/${fresh.some((l) => l.kind === "own") ? "chats" : "leads"}?from=alert`,
      unsubscribeUrl: `${appUrl}/alerts/unsubscribe?token=${token ?? ""}`,
    });
    const result = await sendTransactionalEmail({ to, ...message });
    if (result.error) { failed++; continue; }
    sent++;
    await captureForUser(
      person.id,
      "lead_alert_email_sent",
      {
        own_leads: fresh.filter((l) => l.kind === "own").length,
        similar_leads: fresh.filter((l) => l.kind === "similar").length,
        trigger: opts.leadId ? "instant" : "daily",
      },
      person.estate_company_id,
    );
    await service
      .from("partner_lead_notified")
      .upsert(fresh.map((l) => ({ user_id: person.id, lead_id: l.id, kind: l.kind })), { onConflict: "user_id,lead_id,kind", ignoreDuplicates: true });
  }
  return { sent, failed, skipped };
}
