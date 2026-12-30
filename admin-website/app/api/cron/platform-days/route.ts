import { NextResponse, type NextRequest } from "next/server";
import { savePlatformAiTopics } from "@/lib/platform-ai-topics";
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
  // One source being down must not stop the other.
  const [days, aiTopics] = await Promise.allSettled([savePlatformDays(service), savePlatformAiTopics(service)]);
  for (const r of [days, aiTopics]) if (r.status === "rejected") console.error("Platform performance failed:", r.reason);
  const failed = days.status === "rejected" || aiTopics.status === "rejected";
  return NextResponse.json(
    { days: days.status === "fulfilled" ? days.value : "failed", aiTopics: aiTopics.status === "fulfilled" ? aiTopics.value : "failed" },
    { status: failed ? 500 : 200 },
  );
}
