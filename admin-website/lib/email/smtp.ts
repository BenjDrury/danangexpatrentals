import { ImapFlow } from "imapflow";
import nodemailer from "nodemailer";
import MailComposer from "nodemailer/lib/mail-composer";

let transporter: nodemailer.Transporter | null | undefined;

function getTransporter(): nodemailer.Transporter | null {
  if (transporter !== undefined) return transporter;
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return (transporter = null);
  const port = Number(process.env.SMTP_PORT) || 465;
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

/** SMTP only delivers; the mailbox's Sent folder has to be filled over IMAP. */
async function saveToSent(raw: Buffer): Promise<void> {
  const client = new ImapFlow({
    host: process.env.IMAP_HOST?.trim() || process.env.SMTP_HOST!.trim(),
    port: Number(process.env.IMAP_PORT) || 993,
    secure: true,
    auth: { user: process.env.SMTP_USER!.trim(), pass: process.env.SMTP_PASS! },
    logger: false,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  // A dropped connection must reject the calls below, not crash the server.
  client.on("error", () => {});
  try {
    await client.connect();
    const folders = await client.list();
    const sent = folders.find((m) => m.specialUse === "\\Sent")?.path ?? "Sent";
    await client.append(sent, raw, ["\\Seen"]);
    await client.logout();
  } finally {
    client.close();
  }
}

/** Sends from the PrivateEmail (Namecheap) mailbox configured via SMTP_* env vars. */
export async function sendSmtpEmail(input: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ ok?: true; error?: string; warning?: string }> {
  const t = getTransporter();
  if (!t) return { error: "SMTP not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS." };
  const user = process.env.SMTP_USER!.trim();
  const from = process.env.SMTP_FROM?.trim() || `Benji at Da Nang Expat Rentals <${user}>`;
  let raw: Buffer;
  try {
    // Built once, so the copy in Sent is exactly what was delivered.
    const message = new MailComposer({ from, replyTo: user, ...input }).compile();
    const envelope = message.getEnvelope();
    raw = await message.build();
    await t.sendMail({ envelope, raw });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Failed to send email." };
  }
  try {
    await saveToSent(raw);
  } catch (e) {
    console.error("Could not save the email to the Sent folder:", e);
    return { ok: true, warning: "Sent, but no copy could be saved to your Sent folder." };
  }
  return { ok: true };
}
