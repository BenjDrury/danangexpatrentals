import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";

export type MailboxRow = {
  message_id: string;
  folder: string;
  direction: "inbound" | "outbound";
  sent_at: string;
  from_email: string | null;
  to_emails: string[];
  subject: string | null;
  body: string;
};

const MAX_PER_SYNC = 300;
const MAX_BODY = 8000;

/** Lines that start the quoted history of a reply, in the formats mail clients use. */
const QUOTE_START = [
  /^\s*Replying to .{3,200} on .{5,80}$/i, // PrivateEmail / Spacemail webmail
  /^\s*On .{5,200}wrote:\s*$/i, // Gmail, Apple Mail (English)
  /^\s*Le .{5,200}a écrit\s*:\s*$/i, // French
  /^\s*Am .{5,200}schrieb .{1,200}:\s*$/i, // German
  /^\s*El .{5,200}escribió:\s*$/i, // Spanish
  /^\s*Il .{5,200}ha scritto:\s*$/i, // Italian
  /^\s*Op .{5,200}schreef .{1,200}:\s*$/i, // Dutch
  /^\s*-{2,}\s*(Original Message|Forwarded message)\s*-{2,}/i,
  /^\s*_{10,}\s*$/, // Outlook separator before the From:/Sent: block
];

/** Drops the quoted history so a thread shows what was actually said in each message. */
export function cleanBody(text: string): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  // "On … wrote:" is sometimes wrapped onto two lines.
  const joined = (i: number) => `${lines[i]} ${lines[i + 1] ?? ""}`;
  // A From: line with To:/Sent:/Date:/Subject: in the next few non-empty lines is a quoted header block.
  const headerBlock = (i: number) =>
    /^\s*From:\s.+/i.test(lines[i]) &&
    lines
      .slice(i + 1, i + 9)
      .filter((l) => l.trim())
      .slice(0, 3)
      .some((l) => /^\s*(To|Sent|Date|Subject):/i.test(l));
  const cut = lines.findIndex(
    (l, i) =>
      i > 0 &&
      (QUOTE_START.some((re) => re.test(l)) ||
        (/^\s*(On|Le|Am|El|Il|Op)\s/i.test(l) && QUOTE_START.slice(1, 7).some((re) => re.test(joined(i)))) ||
        headerBlock(i) ||
        /^\s*>/.test(l))
  );
  return (cut > 0 ? lines.slice(0, cut) : lines).join("\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, MAX_BODY);
}

const stripHtml = (html: string) =>
  html
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>|<\/p>|<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n");

/**
 * Reads INBOX and Sent over IMAP (same PrivateEmail mailbox the admin sends from) and returns
 * the messages sent to or from a known address since `since`. Bodies are only downloaded for matches.
 */
export async function readMailbox(known: Set<string>, since: Date): Promise<{ rows: MailboxRow[]; scanned: number }> {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const host = process.env.IMAP_HOST?.trim() || process.env.SMTP_HOST?.trim();
  if (!user || !pass || !host) throw new Error("Mailbox not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS.");
  const own = user.toLowerCase();

  const client = new ImapFlow({
    host,
    port: Number(process.env.IMAP_PORT) || 993,
    secure: true,
    auth: { user, pass },
    logger: false,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 45_000,
  });
  client.on("error", () => {});

  const rows: MailboxRow[] = [];
  let scanned = 0;
  try {
    await client.connect();
    const folders = await client.list();
    const sentPath = folders.find((m) => m.specialUse === "\\Sent")?.path ?? "Sent";
    for (const [folder, outboundFolder] of [["INBOX", false], [sentPath, true]] as const) {
      let lock;
      try {
        lock = await client.getMailboxLock(folder);
      } catch {
        continue; // folder missing
      }
      try {
        const hits: number[] = [];
        for await (const msg of client.fetch({ since }, { uid: true, envelope: true })) {
          scanned++;
          const env = msg.envelope;
          if (!env) continue;
          const from = (env.from ?? []).map((a) => a.address?.toLowerCase()).filter((a): a is string => !!a);
          const to = [...(env.to ?? []), ...(env.cc ?? [])].map((a) => a.address?.toLowerCase()).filter((a): a is string => !!a);
          const others = outboundFolder || from.includes(own) ? to : from;
          if (others.some((a) => a !== own && known.has(a))) hits.push(msg.uid);
        }
        for (const uid of hits.slice(-MAX_PER_SYNC)) {
          const full = await client.fetchOne(String(uid), { source: true }, { uid: true });
          if (!full || !full.source) continue;
          const p = await simpleParser(full.source);
          const fromAddr = p.from?.value?.[0]?.address?.toLowerCase() ?? null;
          const toList = [p.to, p.cc]
            .flatMap((x) => (x ? (Array.isArray(x) ? x : [x]) : []))
            .flatMap((x) => x.value.map((a) => a.address?.toLowerCase()))
            .filter((a): a is string => !!a);
          const text = p.text?.trim() || (typeof p.html === "string" ? stripHtml(p.html) : "");
          rows.push({
            message_id: p.messageId || `${folder}:${uid}`,
            folder,
            direction: outboundFolder || fromAddr === own ? "outbound" : "inbound",
            sent_at: (p.date ?? new Date()).toISOString(),
            from_email: fromAddr,
            to_emails: toList,
            subject: p.subject ?? null,
            body: cleanBody(text),
          });
        }
      } finally {
        lock.release();
      }
    }
    await client.logout();
  } finally {
    client.close();
  }
  return { rows, scanned };
}
