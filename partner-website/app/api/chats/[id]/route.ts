import { NextResponse } from "next/server";
import { requirePartner } from "@/lib/auth";
import { getChat } from "@/lib/data/chats";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requirePartner();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const chat = await getChat(session.estateCompanyId, (await params).id, !session.isAdmin);
  if (!chat) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ chat }, { headers: { "cache-control": "no-store" } });
}
