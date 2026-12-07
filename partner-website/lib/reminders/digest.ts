import type { HomeFeedItem } from "../listing-validity";

/** Changes only when a task comes round again, so each one is announced once. */
export function taskKey(item: HomeFeedItem): string {
  return item.type === "validity"
    ? `validity:${item.listing.id}:${item.listing.last_validity_check ?? "never"}`
    : `facebook:${item.listing.id}:${item.listing.last_facebook_posted_at ?? "never"}`;
}

const COPY = {
  en: {
    validity: (n: number) => (n === 1 ? "1 listing needs to be verified" : `${n} listings need to be verified`),
    facebook: (n: number) =>
      n === 1 ? "1 listing is ready to post on Facebook" : `${n} listings are ready to post on Facebook`,
    hidden: (n: number) =>
      n === 1
        ? "1 of them is hidden from the website until you confirm it is available."
        : `${n} of them are hidden from the website until you confirm they are available.`,
    open: "Open Partner Studio",
    stop: "Stop these reminders",
  },
  vi: {
    validity: (n: number) => `${n} tin đăng cần xác nhận còn trống`,
    facebook: (n: number) => `${n} tin đăng nên đăng lên Facebook`,
    hidden: (n: number) => `${n} tin đang bị ẩn trên trang web cho đến khi bạn xác nhận còn trống.`,
    open: "Mở Partner Studio",
    stop: "Tắt nhắc việc",
  },
};

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** One short summary, however many listings are due. */
export function renderReminder(input: {
  items: HomeFeedItem[];
  locale: string;
  appUrl: string;
  unsubscribeUrl: string;
}): { subject: string; text: string; html: string } {
  const copy = input.locale === "vi" ? COPY.vi : COPY.en;
  const checks = input.items.filter((i) => i.type === "validity");
  const posts = input.items.length - checks.length;
  const hidden = checks.filter((i) => i.type === "validity" && i.stale).length;

  const summary = [
    ...(checks.length ? [copy.validity(checks.length)] : []),
    ...(posts ? [copy.facebook(posts)] : []),
  ];
  const lines = [...summary.map((line) => `${line}.`), ...(hidden ? [copy.hidden(hidden)] : [])];

  const text = [
    ...lines,
    "",
    `${copy.open}: ${input.appUrl}`,
    "",
    "Benji",
    "",
    `${copy.stop}: ${input.unsubscribeUrl}`,
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;color:#2b2b2b;max-width:520px">
${lines.map((line) => `<p style="margin:0 0 10px;font-size:16px">${escapeHtml(line)}</p>`).join("\n")}
<p style="margin-top:20px"><a href="${escapeHtml(input.appUrl)}" style="display:inline-block;background:#2f6f7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">${copy.open}</a></p>
<p>Benji</p>
<p style="font-size:12px;color:#777"><a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#777">${copy.stop}</a></p>
</div>`;
  return { subject: summary.join(", "), text, html };
}
