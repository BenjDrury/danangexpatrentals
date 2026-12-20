import { redirect } from "next/navigation";
import { disableReminder } from "@/lib/data/reminders";
import { captureForUser } from "@/lib/analytics-server";
import { getServiceRoleClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Linked from reminder emails. Needs a click, so mail scanners cannot unsubscribe anyone. */
export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; done?: string }>;
}) {
  const { token = "", done } = await searchParams;

  async function unsubscribe() {
    "use server";
    if (!UUID.test(token)) redirect("/reminders/unsubscribe");
    const result = await disableReminder({ token });
    if (!result.error) {
      const { data } = (await getServiceRoleClient()
        ?.from("task_reminders")
        .select("user_id")
        .eq("unsubscribe_token", token)
        .maybeSingle()) ?? { data: null };
      if (data?.user_id) {
        await captureForUser(data.user_id as string, "task_reminders_disabled", { source: "email_link" });
      }
    }
    redirect(`/reminders/unsubscribe?token=${token}${result.error ? "" : "&done=1"}`);
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-20 text-center">
      <h1 className="font-display text-2xl font-semibold text-charcoal">Task reminders</h1>
      {done ? (
        <p className="mt-3 text-muted">Reminders are off. Đã tắt nhắc việc.</p>
      ) : UUID.test(token) ? (
        <form action={unsubscribe} className="mt-5">
          <button type="submit" className="rounded-quieter bg-ocean px-5 py-2.5 text-sm font-semibold text-white">
            Stop reminder emails · Tắt nhắc việc
          </button>
        </form>
      ) : (
        <p className="mt-3 text-muted">This link is not valid.</p>
      )}
    </main>
  );
}
