import type { HomeFeedItem } from "../listing-validity";

/** Changes when a task comes round again, or when a listing goes from due to hidden. */
export function taskKey(item: HomeFeedItem): string {
  return item.type === "validity"
    ? `validity:${item.listing.id}:${item.listing.last_validity_check ?? "never"}:${item.stale ? "stale" : "due"}`
    : `facebook:${item.listing.id}:${item.listing.last_facebook_posted_at ?? "never"}`;
}

const COPY = {
  en: {
    subject: (n: number) => (n === 1 ? "1 task for your listings" : `${n} tasks for your listings`),
    intro: "These are due in Partner Studio:",
    validity: "Confirm it is still available",
    stale: "Hidden from the website until you confirm it is available",
    facebook: "Post it on Facebook again",
    open: "Open Partner Studio",
    stop: "Stop these reminders",
  },
  vi: {
    subject: (n: number) => `${n} việc cần làm cho tin đăng của bạn`,
    intro: "Các việc đến hạn trong Partner Studio:",
    validity: "Xác nhận tin vẫn còn trống",
    stale: "Tin đang bị ẩn trên trang web cho đến khi bạn xác nhận còn trống",
    facebook: "Đăng lại lên Facebook",
    open: "Mở Partner Studio",
    stop: "Tắt nhắc việc",
  },
};

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function renderReminder(input: {
  items: HomeFeedItem[];
  locale: string;
  appUrl: string;
  unsubscribeUrl: string;
}): { subject: string; text: string; html: string } {
  const copy = input.locale === "vi" ? COPY.vi : COPY.en;
  const rows = input.items.map((item) => ({
    title: item.listing.title,
    action: item.type !== "validity" ? copy.facebook : item.stale ? copy.stale : copy.validity,
    url: `${input.appUrl}/listings/${item.listing.id}${item.type === "validity" ? "" : "?tab=promote"}`,
  }));
  const text = [
    copy.intro,
    "",
    ...rows.map((r) => `- ${r.title}: ${r.action}\n  ${r.url}`),
    "",
    `${copy.open}: ${input.appUrl}`,
    "",
    "Benji",
    "",
    `${copy.stop}: ${input.unsubscribeUrl}`,
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;color:#2b2b2b;max-width:520px">
<p>${copy.intro}</p>
${rows
  .map(
    (r) =>
      `<p style="margin:0 0 14px"><a href="${escapeHtml(r.url)}" style="color:#2f6f7e;font-weight:bold">${escapeHtml(r.title)}</a><br>${escapeHtml(r.action)}</p>`,
  )
  .join("\n")}
<p><a href="${escapeHtml(input.appUrl)}" style="display:inline-block;background:#2f6f7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">${copy.open}</a></p>
<p>Benji</p>
<p style="font-size:12px;color:#777"><a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#777">${copy.stop}</a></p>
</div>`;
  return { subject: copy.subject(rows.length), text, html };
}
