import nodemailer from "nodemailer";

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

/** Sends from the PrivateEmail (Namecheap) mailbox configured via SMTP_* env vars. */
export async function sendSmtpEmail(input: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ ok?: true; error?: string }> {
  const t = getTransporter();
  if (!t) return { error: "SMTP not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS." };
  const user = process.env.SMTP_USER!.trim();
  const from = process.env.SMTP_FROM?.trim() || `Benji at Da Nang Expat Rentals <${user}>`;
  try {
    await t.sendMail({ from, replyTo: user, ...input });
    return { ok: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Failed to send email." };
  }
}
