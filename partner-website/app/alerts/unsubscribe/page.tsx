import { redirect } from "next/navigation";
import { getServiceRoleClient } from "@/lib/supabase/server";
import { captureForUser } from "@/lib/analytics-server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Linked from lead alert emails. Needs a click, so mail scanners cannot unsubscribe anyone. */
export default async function AlertsUnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; done?: string }>;
}) {
  const { token = "", done } = await searchParams;

  async function unsubscribe() {
    "use server";
    if (!UUID.test(token)) redirect("/alerts/unsubscribe");
    const service = getServiceRoleClient();
    const { data, error } = service
      ? await service
          .from("partner_lead_alerts")
          .update({ notify_own: false, notify_similar: false, updated_at: new Date().toISOString() })
          .eq("unsubscribe_token", token)
          .select("user_id")
          .maybeSingle()
      : { data: null, error: true };
    if (!error && data?.user_id) {
      await captureForUser(data.user_id as string, "lead_alerts_disabled", { source: "email_link" });
    }
    redirect(`/alerts/unsubscribe?token=${token}${error ? "" : "&done=1"}`);
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-20 text-center">
      <h1 className="font-display text-2xl font-semibold text-charcoal">Lead alerts</h1>
      {done ? (
        <p className="mt-3 text-muted">Lead alerts are off. Đã tắt thông báo khách.</p>
      ) : UUID.test(token) ? (
        <form action={unsubscribe} className="mt-5">
          <button type="submit" className="rounded-quieter bg-ocean px-5 py-2.5 text-sm font-semibold text-white">
            Stop lead emails · Tắt email khách
          </button>
        </form>
      ) : (
        <p className="mt-3 text-muted">This link is not valid.</p>
      )}
    </main>
  );
}
