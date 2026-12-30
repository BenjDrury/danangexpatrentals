import { NextResponse } from "next/server";
import { isChatLang } from "types";
import { requirePartner } from "@/lib/auth";
import { getChat } from "@/lib/data/chats";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requirePartner();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const lang = new URL(request.url).searchParams.get("lang");
  const chat = await getChat(session.estateCompanyId, (await params).id, !session.isAdmin, isChatLang(lang) ? lang : undefined);
  if (!chat) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ chat }, { headers: { "cache-control": "no-store" } });
}
