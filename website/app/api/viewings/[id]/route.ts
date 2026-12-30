import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { CALENDAR_HEADERS, calendarFile } from "types";
import { UUID_RE } from "@/lib/lead-service";
import { getMyViewing } from "@/lib/renter/chats";
import { hasRenterCookie } from "@/lib/renter/constants";

export const dynamic = "force-dynamic";

/** A confirmed viewing of the signed-in renter as a calendar file. The database gives nothing to anyone else. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasRenterCookie((await cookies()).getAll())) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const entry = UUID_RE.test(id) ? await getMyViewing(id) : null;
  if (!entry) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return new NextResponse(calendarFile(entry), { headers: CALENDAR_HEADERS });
}
