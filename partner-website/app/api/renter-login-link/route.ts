import { NextResponse, after, type NextRequest } from "next/server";
import { sendRenterLoginLink } from "@/lib/renter-login";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

/**
 * Emails a renter the link that signs them in to "My requests" on the public site. It lives here so the
 * service role key stays off the public site.
 *
 * Open on purpose, like any "send me a login link" form. The answer is the same for every address and is
 * sent before we look the address up, so neither the reply nor its timing says whether an account exists.
 * How often we send is limited in the database (renter_login_gate, supabase/68-renter-accounts.sql).
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { email?: unknown; lang?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 200 || !EMAIL.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  const lang = body?.lang === "vi" ? "vi" : "en";
  after(() => sendRenterLoginLink(email, lang));
  return NextResponse.json({ ok: true }, { status: 202 });
}
