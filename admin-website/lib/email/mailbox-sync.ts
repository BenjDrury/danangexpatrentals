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

/** Drops the quoted history so a thread shows what was actually said in each message. */
function cleanBody(text: string): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const cut = lines.findIndex(
    (l, i) =>
      /^\s*On .{5,200}wrote:\s*$/i.test(l) ||
      /^\s*-{2,}\s*Original Message\s*-{2,}/i.test(l) ||
      (/^\s*From:\s.+/i.test(l) && /^\s*(Sent|Date):/i.test(lines[i + 1] ?? "")) ||
      (/^\s*>/.test(l) && i > 0)
  );
  return (cut > 0 ? lines.slice(0, cut) : lines).join("\n").trim().slice(0, MAX_BODY);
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
