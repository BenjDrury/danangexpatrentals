import { NextResponse, type NextRequest } from "next/server";
import { isChatLang } from "types";
import { translateMessage } from "@/lib/chat-translate";
import { getServiceRoleClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 40;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The website asks for a translation for a signed-in renter, because the OpenAI key and the all-access key live here.
 * It sends the renter's own login token. The database checks that the message is in a chat of that renter.
 */
export async function POST(request: NextRequest) {
  const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  const service = getServiceRoleClient();
  const user = token && service ? (await service.auth.getUser(token)).data.user : null;
  if (!user) return NextResponse.json({ error: "gone" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { message?: unknown; lang?: unknown } | null;
  if (typeof body?.message !== "string" || !UUID.test(body.message) || !isChatLang(body.lang)) {
    return NextResponse.json({ error: "gone" }, { status: 400 });
  }
  const { text, error } = await translateMessage({ messageId: body.message, lang: body.lang, userId: user.id, companyId: null });
  return NextResponse.json(text ? { text } : { error }, { headers: { "cache-control": "no-store" } });
}
