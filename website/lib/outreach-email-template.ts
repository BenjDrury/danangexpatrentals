import { absoluteUrl } from "@/lib/seo";

export type EmailListing = {
  title: string;
  price: string;
  area: string;
  bedrooms: number | null;
  image: string | null;
  url: string;
  /** Short AI-written reason this listing fits. */
  note?: string;
};

export type EmailContent = {
  preheader?: string;
  greeting: string;
  intro: string[];
  context?: { label: string; value: string }[];
  listingsHeading?: string;
  listings: EmailListing[];
  outro: string;
};

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

function listingCard(l: EmailListing): string {
  const meta = [l.bedrooms ? `${l.bedrooms} bed` : null, l.area].filter(Boolean).join(" · ");
  return `
<tr><td style="padding:0 0 20px 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e6e0d6;border-radius:12px;overflow:hidden;background:#ffffff;">
    ${
      l.image
        ? `<tr><td><a href="${esc(l.url)}"><img src="${esc(l.image)}" alt="${esc(l.title)}" width="536" style="display:block;width:100%;max-width:536px;height:auto;max-height:300px;object-fit:cover;border:0;"></a></td></tr>`
        : ""
    }
    <tr><td style="padding:16px 18px 18px 18px;font-family:${FONT};">
      <div style="font-size:16px;line-height:1.35;font-weight:600;color:#1f2933;">${esc(l.title)}</div>
      <div style="margin-top:4px;font-size:13px;color:#6b7785;">${esc(meta)}</div>
      ${l.note ? `<div style="margin-top:8px;font-size:14px;line-height:1.5;color:#374151;">${esc(l.note)}</div>` : ""}
      <div style="margin-top:10px;font-size:18px;font-weight:700;color:#2f6f7e;">${esc(l.price)}</div>
      <div style="margin-top:14px;"><a href="${esc(l.url)}" style="display:inline-block;background:#2f6f7e;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:10px 18px;border-radius:8px;">View apartment</a></div>
    </td></tr>
  </table>
</td></tr>`;
}

export function renderEmailHtml(c: EmailContent): string {
  const site = absoluteUrl("/");
  const p = (t: string) =>
    `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#374151;">${esc(t)}</p>`;
  const context =
    c.context && c.context.length
      ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px 0;background:#faf8f5;border-radius:10px;width:100%;"><tr><td style="padding:14px 18px;font-family:${FONT};font-size:14px;color:#374151;line-height:1.7;">
<div style="font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#6b7785;margin-bottom:4px;">What you shared</div>
${c.context.map((r) => `<div><span style="color:#6b7785;">${esc(r.label)}:</span> <strong>${esc(r.value)}</strong></div>`).join("")}
</td></tr></table>`
      : "";

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1ebe2;">
${c.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(c.preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1ebe2;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;">
  <tr><td style="background:#2f6f7e;padding:20px 32px;font-family:${FONT};font-size:18px;font-weight:700;color:#ffffff;letter-spacing:.01em;">Da Nang Expat Rentals</td></tr>
  <tr><td style="padding:30px 32px 8px 32px;font-family:${FONT};">
    <h1 style="margin:0 0 16px 0;font-size:22px;line-height:1.3;color:#1f2933;">${esc(c.greeting)}</h1>
    ${c.intro.map(p).join("")}
    ${context}
    ${c.listingsHeading ? `<h2 style="margin:8px 0 16px 0;font-size:16px;color:#1f2933;">${esc(c.listingsHeading)}</h2>` : ""}
  </td></tr>
  ${c.listings.length ? `<tr><td style="padding:0 32px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${c.listings.map(listingCard).join("")}</table></td></tr>` : ""}
  <tr><td style="padding:4px 32px 32px 32px;font-family:${FONT};">
    ${p(c.outro)}
    <p style="margin:18px 0 0 0;font-size:15px;color:#374151;">Benji</p>
    <p style="margin:2px 0 0 0;font-size:13px;color:#6b7785;">Da Nang Expat Rentals<br><a href="${esc(site)}" style="color:#2f6f7e;text-decoration:none;">${esc(site.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a></p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
}
