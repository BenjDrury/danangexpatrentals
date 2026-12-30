"use server";

import { after } from "next/server";
import { isChatLang, type ChatTranslateError } from "types";
import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import { groupAreaRequests } from "@/lib/area-requests";
import { emailAboutMessage } from "@/lib/chat-email";
import { translateMessage } from "@/lib/chat-translate";
import { openChat, sendRealtorMessage, type ChatErrorCode } from "@/lib/data/chats";
import { getLeadsForCompany } from "@/lib/data/leads";

/** Opens the chat with a renter from the inbox. Only people this company sees there can be written to. */
export async function startChat(personId: string): Promise<{ chatId?: string; error?: true }> {
  const session = await requirePartner();
  if (!session || session.isAdmin) return { error: true };
  const leads = (await getLeadsForCompany(session.estateCompanyId)).filter((l) => l.personId === personId);
  if (!leads.length) return { error: true };
  const own = leads.filter((l) => l.kind === "own");
  const area = own.length ? null : groupAreaRequests(leads)[0];
  const lookingFor = area ? [area.areas.join(", "), area.wanted, area.budget, area.moveDate, area.stay].filter(Boolean).join(" · ") || null : null;
  const requests = [...(own.length ? own : leads)].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const chatId = await openChat(session.estateCompanyId, requests.map((l) => l.id), lookingFor);
  if (!chatId) return { error: true };
  await captureServer("chat_opened", { source: own.length ? "own_request" : "area_request", lead_id: requests[0].id }, session);
  return { chatId };
}

/** Translates one message of a renter, once per language. The database checks that it is in a chat of this company. */
export async function translateChatMessage(messageId: string, lang: string): Promise<{ text?: string; error?: ChatTranslateError }> {
  const session = await requirePartner();
  if (!session || typeof messageId !== "string" || !isChatLang(lang)) return { error: "gone" };
  const result = await translateMessage({ messageId, lang, userId: session.user.id, companyId: session.estateCompanyId });
  await captureServer("chat_message_translated", { lang, outcome: result.error ?? (result.saved ? "saved" : "new") }, session);
  return { text: result.text, error: result.error };
}

export async function sendChatMessage(
  chatId: string,
  body: string,
  homeId: string | null,
): Promise<{ error?: ChatErrorCode; found?: string }> {
  const session = await requirePartner();
  if (!session || session.isAdmin) return { error: "failed" };
  if (typeof chatId !== "string" || typeof body !== "string") return { error: "failed" };
  const result = await sendRealtorMessage({
    companyId: session.estateCompanyId,
    userId: session.user.id,
    chatId,
    body,
    homeId: typeof homeId === "string" ? homeId : null,
  });
  if (result.messageId) {
    const id = result.messageId;
    after(() => emailAboutMessage(id));
    await captureServer("chat_message_sent", { chat_id: chatId, message_length: body.trim().length, has_home: !!homeId }, session);
  } else {
    await captureServer("chat_message_refused", { chat_id: chatId, reason: result.error ?? null }, session);
  }
  return { error: result.error, found: result.found };
}
