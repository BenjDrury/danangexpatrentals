import { NextResponse, type NextRequest } from "next/server";
import { runLeadAlerts } from "@/lib/lead-alerts";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Daily (see vercel.json): lead emails for every partner, own-listing interest and similar requests.
 * Interest in an own listing normally went out already (see api/lead-alert); this catches any that failed.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await runLeadAlerts({ kinds: ["own", "similar"] });
  return NextResponse.json(result);
}
