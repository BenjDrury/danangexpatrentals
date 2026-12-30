"use server";

import { after } from "next/server";
import { isChatLang, listingRef, type ChatTranslateError, type ViewingEvent } from "types";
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

/**
 * Translates one message of a realtor, once per language. Partner Studio does it, because it has the keys. It gets the
 * renter's own login, and the database checks that the message is in a chat of theirs.
 */
export async function translateMyChatMessage(messageId: string, lang: string): Promise<{ text?: string; error?: ChatTranslateError }> {
  if (typeof messageId !== "string" || !UUID_RE.test(messageId) || !isChatLang(lang)) return { error: "gone" };
  try {
    const supabase = await createRenterClient();
    const token = (await supabase.auth.getSession()).data.session?.access_token;
    if (!token) return { error: "gone" };
    const res = await fetch(`${partnerAppUrl()}/api/chat-translate`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ message: messageId, lang }),
      cache: "no-store",
      signal: AbortSignal.timeout(35_000),
    });
    const data = (await res.json()) as { text?: string; error?: ChatTranslateError };
    return data.text ? { text: data.text } : { error: data.error ?? "failed" };
  } catch (e) {
    console.error("Chat translation failed:", e instanceof Error ? e.message : e);
    return { error: "failed" };
  }
}

export type ViewingError = "late" | "done" | "busy" | "gone" | "failed";

/** Confirms one of the suggested times, declines them, or cancels. The database checks that the viewing is theirs. */
export async function answerMyViewing(viewingId: string, event: Exclude<ViewingEvent, "offer">, time: string | null): Promise<{ error?: ViewingError }> {
  if (typeof viewingId !== "string" || !UUID_RE.test(viewingId) || (time !== null && Number.isNaN(Date.parse(String(time))))) return { error: "gone" };
  const supabase = await createRenterClient();
  const { data, error } = await supabase
    .rpc("answer_my_viewing", { p_viewing: viewingId, p_event: event, p_time: time })
    .single<{ outcome: string; message_id: string | null }>();
  if (error || !data) {
    console.error("answer_my_viewing:", error?.message);
    return { error: "failed" };
  }
  if (data.outcome !== "sent" || !data.message_id) return { error: data.outcome as ViewingError };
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
