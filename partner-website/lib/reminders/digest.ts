import type { HomeFeedItem } from "../listing-validity";

/** Changes only when a task comes round again, so each one is announced once. */
export function taskKey(item: HomeFeedItem): string {
  switch (item.type) {
    case "validity":
      return `validity:${item.listing.id}:${item.listing.last_validity_check ?? "never"}`;
    case "facebook_repost":
      return `facebook:${item.listing.id}:${item.listing.last_facebook_posted_at ?? "never"}`;
    case "relist":
      return `relist:${item.listing.id}:${item.listing.lease_ends_on ?? "never"}`;
  }
}

/** At most this many listings get their own line (and one-tap link) in one email. */
const MAX_LISTED = 8;

const COPY = {
  en: {
    validity: (n: number) => (n === 1 ? "1 listing needs to be verified" : `${n} listings need to be verified`),
    facebook: (n: number) =>
      n === 1 ? "1 listing is ready to post on Facebook" : `${n} listings are ready to post on Facebook`,
    relist: (n: number) => (n === 1 ? "1 lease is ending soon" : `${n} leases are ending soon`),
    hidden: (n: number) =>
      n === 1
        ? "1 of them is hidden from the website until you confirm it is available."
        : `${n} of them are hidden from the website until you confirm they are available.`,
    answer: "Answer in one tap, no login needed:",
    still: "Still available?",
    relistAsk: (date: string) => `Lease ends ${date}. Relist it?`,
    more: (n: number) => `and ${n} more in Partner Studio`,
    open: "Open Partner Studio",
    stop: "Stop these reminders",
  },
  vi: {
    validity: (n: number) => `${n} tin cần bạn xác nhận còn trống`,
    facebook: (n: number) => `${n} tin đã đến lúc đăng lên Facebook`,
    relist: (n: number) => `${n} hợp đồng thuê sắp hết hạn`,
    hidden: (n: number) => `${n} tin đang bị ẩn trên trang web. Xác nhận còn trống để hiện lại.`,
    answer: "Trả lời bằng một chạm, không cần đăng nhập:",
    still: "Còn trống không?",
    relistAsk: (date: string) => `Hết hạn thuê ${date}. Đăng lại?`,
    more: (n: number) => `và ${n} tin khác trong Partner Studio`,
    open: "Mở Partner Studio",
    stop: "Tắt nhắc việc",
  },
};

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function formatDay(iso: string, locale: string): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return d.toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

type ListedLine = { label: string; ask: string; url: string };

/** One short summary, plus a one-tap link per listing when links can be signed. */
export function renderReminder(input: {
  items: HomeFeedItem[];
  locale: string;
  appUrl: string;
  unsubscribeUrl: string;
  /** Signed no-login link for one listing; null when links are unavailable. */
  quickUrl?: (listingId: string) => string | null;
}): { subject: string; text: string; html: string } {
  const copy = input.locale === "vi" ? COPY.vi : COPY.en;
  const checks = input.items.filter((i) => i.type === "validity");
  const relists = input.items.filter((i) => i.type === "relist");
  const posts = input.items.filter((i) => i.type === "facebook_repost").length;
  const hidden = checks.filter((i) => i.type === "validity" && i.stale).length;

  const summary = [
    ...(checks.length ? [copy.validity(checks.length)] : []),
    ...(relists.length ? [copy.relist(relists.length)] : []),
    ...(posts ? [copy.facebook(posts)] : []),
  ];
  const lines = [...summary.map((line) => `${line}.`), ...(hidden ? [copy.hidden(hidden)] : [])];

  const listed: ListedLine[] = [];
  for (const item of [...checks, ...relists]) {
    const url = input.quickUrl?.(item.listing.id);
    if (!url) continue;
    listed.push({
      label: item.listing.title,
      ask:
        item.type === "relist" && item.listing.lease_ends_on
          ? copy.relistAsk(formatDay(item.listing.lease_ends_on, input.locale))
          : copy.still,
      url,
    });
  }
  const shown = listed.slice(0, MAX_LISTED);
  const rest = listed.length - shown.length;

  const text = [
    ...lines,
    ...(shown.length
      ? [
          "",
          copy.answer,
          ...shown.map((l) => `- ${l.label}: ${l.ask} ${l.url}`),
          ...(rest > 0 ? [`- ${copy.more(rest)}`] : []),
        ]
      : []),
    "",
    `${copy.open}: ${input.appUrl}`,
    "",
    "Benji",
    "",
    `${copy.stop}: ${input.unsubscribeUrl}`,
  ].join("\n");

  const listHtml = shown.length
    ? `<p style="margin:16px 0 6px;font-size:14px;color:#555">${escapeHtml(copy.answer)}</p>
<ul style="margin:0;padding-left:18px">
${shown
  .map(
    (l) =>
      `<li style="margin:0 0 6px"><strong>${escapeHtml(l.label)}</strong><br><a href="${escapeHtml(l.url)}" style="color:#2f6f7e">${escapeHtml(l.ask)}</a></li>`,
  )
  .join("\n")}
${rest > 0 ? `<li style="color:#777">${escapeHtml(copy.more(rest))}</li>` : ""}
</ul>`
    : "";

  const html = `<div style="font-family:Arial,sans-serif;color:#2b2b2b;max-width:520px">
${lines.map((line) => `<p style="margin:0 0 10px;font-size:16px">${escapeHtml(line)}</p>`).join("\n")}
${listHtml}
<p style="margin-top:20px"><a href="${escapeHtml(input.appUrl)}" style="display:inline-block;background:#2f6f7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">${copy.open}</a></p>
<p>Benji</p>
<p style="font-size:12px;color:#777"><a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#777">${copy.stop}</a></p>
</div>`;
  return { subject: summary.join(", "), text, html };
}
