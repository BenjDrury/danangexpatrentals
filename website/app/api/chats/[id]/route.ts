import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { UUID_RE } from "@/lib/lead-service";
import { getMyChatMessages } from "@/lib/renter/chats";
import { hasRenterCookie } from "@/lib/renter/constants";

export const dynamic = "force-dynamic";

/** One chat of the signed-in renter, marked as read. The database gives nothing to anyone else. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasRenterCookie((await cookies()).getAll())) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!UUID_RE.test(id)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const messages = await getMyChatMessages(id);
  return NextResponse.json({ messages }, { status: messages ? 200 : 502, headers: { "cache-control": "no-store" } });
}
