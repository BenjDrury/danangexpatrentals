import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServiceRoleClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Messages from realtors", robots: { index: false }, referrer: "no-referrer" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Linked from the emails a renter gets about chats. Needs a click, so mail scanners cannot stop anything. */
export default async function StopChatPage({ searchParams }: { searchParams: Promise<{ token?: string; done?: string }> }) {
  const { token = "", done } = await searchParams;

  async function stop(form: FormData) {
    "use server";
    if (!UUID.test(token)) redirect("/chat/stop");
    const service = getServiceRoleClient();
    const { data } = service
      ? await service.from("chats").update({ renter_stopped_at: new Date().toISOString() }).eq("stop_token", token).select("renter_email").maybeSingle()
      : { data: null };
    let ok = !!data;
    if (service && data && form.get("who") === "all") {
      const { error } = await service.from("chat_optouts").upsert({ email: data.renter_email }, { onConflict: "email", ignoreDuplicates: true });
      ok = !error;
    }
    redirect(`/chat/stop?token=${token}&done=${ok ? (form.get("who") === "all" ? "all" : "one") : "failed"}`);
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-20 text-center">
      <h1 className="font-display text-2xl font-semibold text-charcoal">Messages from realtors</h1>
      {done === "one" || done === "all" ? (
        <p className="mt-3 text-muted">
          {done === "all"
            ? "Done. Realtors you haven't written to can no longer message you."
            : "Done. This realtor can no longer message you."}{" "}
          If you write to a realtor or ask about one of their homes, they can answer you.
        </p>
      ) : UUID.test(token) ? (
        <form action={stop} className="mt-5 flex flex-col gap-3">
          {done === "failed" ? <p role="alert" className="text-sm text-coral-deep">That didn&apos;t work. Try again.</p> : null}
          <button type="submit" name="who" value="one" className="rounded-quieter bg-ocean px-5 py-2.5 text-sm font-semibold text-white">
            Stop messages from this realtor
          </button>
          <button type="submit" name="who" value="all" className="rounded-quieter border border-line bg-white px-5 py-2.5 text-sm font-semibold text-charcoal">
            Stop first messages from all realtors
          </button>
        </form>
      ) : (
        <p className="mt-3 text-muted">This link is not valid.</p>
      )}
    </main>
  );
}
