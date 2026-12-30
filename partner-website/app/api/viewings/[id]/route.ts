import { NextResponse } from "next/server";
import { CALENDAR_HEADERS, calendarFile } from "types";
import { requirePartner } from "@/lib/auth";
import { getCompanyViewing } from "@/lib/data/chats";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A confirmed viewing of the signed-in person's company as a calendar file. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requirePartner();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  const v = UUID.test(id) ? await getCompanyViewing(session.estateCompanyId, id) : null;
  if (v?.status !== "confirmed" || !v.chosen) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const vi = new URL(request.url).searchParams.get("lang") === "vi";
  const studio = (process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com").replace(/\/$/, "");
  const file = calendarFile({
    id: v.id,
    title: `${vi ? "Xem nhà" : "Viewing"}: ${v.title ?? (vi ? "nhà ở Đà Nẵng" : "home in Da Nang")}`,
    start: v.chosen,
    place: v.place,
    details: `${vi ? "Với khách thuê. Tin nhắn" : "With a renter. Chat"}: ${studio}/chats/${v.chatId}`,
  });
  return new NextResponse(file, { headers: CALENDAR_HEADERS });
}
