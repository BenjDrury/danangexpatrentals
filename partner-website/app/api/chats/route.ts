import { NextResponse } from "next/server";
import { requirePartner } from "@/lib/auth";
import { listChats } from "@/lib/data/chats";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requirePartner();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  return NextResponse.json({ chats: await listChats(session.estateCompanyId) }, { headers: { "cache-control": "no-store" } });
}
