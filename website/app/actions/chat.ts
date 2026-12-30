"use server";

import { after } from "next/server";
import { listingRef } from "types";
import { getApartmentById } from "@/lib/data";
import { UUID_RE } from "@/lib/lead-service";
import { partnerAppUrl } from "@/lib/renter/login-link";
import { createRenterClient } from "@/lib/renter/session";

export type ChatSendError = "empty" | "long" | "busy" | "gone" | "failed";

/** Partner Studio emails the realtor if they don't read it: only that app can look up their address. */
async function announce(messageId: string) {
  try {
    const res = await fetch(`${partnerAppUrl()}/api/chat-alert`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: messageId }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("Chat alert failed:", res.status);
  } catch (e) {
    console.error("Chat alert failed:", e);
  }
}

/** The database checks that the chat belongs to the signed-in renter. */
export async function sendMyChatMessage(chatId: string, body: string): Promise<{ error?: ChatSendError }> {
  if (typeof chatId !== "string" || !UUID_RE.test(chatId) || typeof body !== "string") return { error: "gone" };
  if (body.length > 4000) return { error: "long" };
  const ref = listingRef(body);
  const home = ref ? await getApartmentById(ref) : null;
  const supabase = await createRenterClient();
  const { data, error } = await supabase
    .rpc("send_my_chat_message", { p_chat: chatId, p_body: body, p_apartment: home?.id ?? null })
    .single<{ outcome: string; message_id: string | null }>();
  if (error || !data) {
    console.error("send_my_chat_message:", error?.message);
    return { error: "failed" };
  }
  if (data.outcome !== "sent" || !data.message_id) return { error: data.outcome as ChatSendError };
  const id = data.message_id;
  after(() => announce(id));
  return {};
}

/** Stops, or allows again, messages from the realtor in this chat. */
export async function stopMyChat(chatId: string, stop: boolean): Promise<{ ok: boolean }> {
  if (typeof chatId !== "string" || !UUID_RE.test(chatId)) return { ok: false };
  const supabase = await createRenterClient();
  const { data, error } = await supabase.rpc("stop_my_chat", { p_chat: chatId, p_stop: stop === true });
  if (error) console.error("stop_my_chat:", error.message);
  return { ok: !error && data === true };
}
