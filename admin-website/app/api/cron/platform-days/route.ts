import { NextResponse, type NextRequest } from "next/server";
import { savePlatformDays } from "@/lib/platform-days";
import { getServiceRoleClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Daily (see vercel.json, 17:30 UTC = 00:30 in Vietnam): saves the day that just ended for Partner Studio. */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const service = getServiceRoleClient();
  if (!service) return NextResponse.json({ error: "Missing service role" }, { status: 500 });
  try {
    return NextResponse.json({ days: await savePlatformDays(service) });
  } catch (e) {
    console.error("Platform days failed:", e);
    return NextResponse.json({ error: "Could not save the totals." }, { status: 500 });
  }
}
