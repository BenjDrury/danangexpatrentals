import { after, NextResponse, type NextRequest } from "next/server";
import { emailAboutMessage } from "@/lib/chat-email";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The website calls this after a renter writes in a chat, because the key that finds the realtor's address lives
 * here. Open on purpose: it takes only a message's id, the database allows one email per unread batch, and the
 * answer is always the same.
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { message?: unknown } | null;
  const message = body?.message;
  if (typeof message === "string" && UUID.test(message)) after(() => emailAboutMessage(message));
  return NextResponse.json({ ok: true }, { status: 202 });
}
