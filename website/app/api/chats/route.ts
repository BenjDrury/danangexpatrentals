import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getMyChats } from "@/lib/renter/chats";
import { hasRenterCookie } from "@/lib/renter/constants";
import { viewedRenter } from "@/lib/renter/view-as";

export const dynamic = "force-dynamic";

/** The signed-in renter's chats. The database gives nothing to anyone else. */
export async function GET() {
  if (!hasRenterCookie((await cookies()).getAll()) && !(await viewedRenter())) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const chats = await getMyChats();
  return NextResponse.json({ chats }, { status: chats ? 200 : 502, headers: { "cache-control": "no-store" } });
}
