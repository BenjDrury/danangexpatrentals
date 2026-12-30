import { NextResponse, type NextRequest } from "next/server";
import { LEAD_NOTIFY_EMAIL } from "backend";
import { makeWeeklyFacebookPost } from "@/lib/data/facebook-post";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { getServiceRoleClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Row = { id: string; kind: string; title: string; notes: string | null; due_at: string; lead_id: string | null };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/**
 * Daily (see vercel.json, 01:00 UTC = 08:00 in Vietnam): emails the admin one digest of every
 * open task whose due date has come, then stamps reminded_at so each one is only sent once.
 * Once a week it first makes the Facebook post, whose task is then part of that email.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const service = getServiceRoleClient();
  if (!service) return NextResponse.json({ error: "Missing service role" }, { status: 500 });

  // The reminders must go out even when this fails.
  await makeWeeklyFacebookPost(service).catch((e) => console.error("Weekly Facebook post failed:", e));

  const { data, error } = await service
    .from("admin_tasks")
    .select("id, kind, title, notes, due_at, lead_id")
    .is("done_at", null)
    .is("reminded_at", null)
    .not("due_at", "is", null)
    .lte("due_at", new Date().toISOString())
    .order("due_at", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const tasks = (data ?? []) as Row[];
  if (!tasks.length) return NextResponse.json({ sent: 0 });

  const leadIds = [...new Set(tasks.map((t) => t.lead_id).filter((v): v is string => !!v))];
  const { data: leads } = leadIds.length
    ? await service.from("leads").select("id, email, whatsapp").in("id", leadIds)
    : { data: [] };
  const leadMap = new Map((leads ?? []).map((l) => [String(l.id), l as { email: string | null; whatsapp: string | null }]));

  const appUrl = (process.env.NEXT_PUBLIC_ADMIN_URL || "https://admin.danangexpatrentals.com").replace(/\/$/, "");
  const items = tasks.map((t) => {
    const lead = t.lead_id ? leadMap.get(t.lead_id) : undefined;
    const who = lead ? [lead.email, lead.whatsapp].filter(Boolean).join(" · ") : null;
    const link = t.kind === "facebook_post" ? `${appUrl}/facebook` : t.lead_id && t.kind !== "follow_up" && t.kind !== "update_renter" ? `${appUrl}/leads/${t.lead_id}` : `${appUrl}/tasks`;
    const due = new Date(t.due_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Ho_Chi_Minh" });
    return { ...t, who, link, due };
  });

  const subject =
    items.length === 1 ? `Reminder: ${items[0].title}` : `${items.length} reminders for today`;
  const text = [
    "Due today:",
    "",
    ...items.map((i) => [`• ${i.title} (${i.due})`, i.who && `  ${i.who}`, i.notes && `  ${i.notes}`, `  ${i.link}`].filter(Boolean).join("\n")),
    "",
    `All tasks: ${appUrl}/tasks`,
  ].join("\n");
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;color:#1f2937">
<p style="margin:0 0 12px">Due today:</p>
${items
  .map(
    (i) => `<div style="margin:0 0 14px;padding:12px 14px;border:1px solid #e5e7eb;border-radius:10px">
<div style="font-weight:600">${esc(i.title)}</div>
<div style="color:#6b7280;font-size:13px;margin-top:2px">${esc(i.due)}${i.who ? ` · ${esc(i.who)}` : ""}</div>
${i.notes ? `<div style="margin-top:6px">${esc(i.notes)}</div>` : ""}
<a href="${i.link}" style="display:inline-block;margin-top:8px;color:#0e7490">Open →</a>
</div>`,
  )
  .join("")}
<p style="color:#6b7280;font-size:13px"><a href="${appUrl}/tasks" style="color:#0e7490">All tasks</a></p>
</div>`;

  const result = await sendTransactionalEmail({ to: LEAD_NOTIFY_EMAIL, subject, text, html });
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });

  await service
    .from("admin_tasks")
    .update({ reminded_at: new Date().toISOString() })
    .in("id", tasks.map((t) => t.id));

  return NextResponse.json({ sent: items.length });
}
