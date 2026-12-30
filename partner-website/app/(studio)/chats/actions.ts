"use server";

import { after } from "next/server";
import { isChatLang, VIEWING_MAX_TIMES, viewingTime, type ChatTranslateError } from "types";
import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import { groupAreaRequests } from "@/lib/area-requests";
import { emailAboutMessage } from "@/lib/chat-email";
import { translateMessage } from "@/lib/chat-translate";
import { firstMessage } from "@/lib/first-message";
import { MAX_FIRST_HOMES } from "@/lib/request-match";
import { cancelCompanyViewing, offerViewing, openChat, sendRealtorMessage, type ChatErrorCode } from "@/lib/data/chats";
import { getLeadsForCompany, type PartnerLead } from "@/lib/data/leads";

function openChatWith(companyId: string, leads: PartnerLead[]): Promise<string | null> {
  const own = leads.filter((l) => l.kind === "own");
  const area = own.length ? null : groupAreaRequests(leads)[0];
  const lookingFor = area ? [area.areas.join(", "), area.wanted, area.budget, area.moveDate, area.stay].filter(Boolean).join(" · ") || null : null;
  const requests = [...(own.length ? own : leads)].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return openChat(companyId, requests.map((l) => l.id), lookingFor);
}

/**
 * Opens the chat with a renter who asked about one of the company's homes, was introduced by us, or is in a chat with it
 * already. Anyone else needs a home that is close to their request: see writeAboutHomes.
 */
export async function startChat(personId: string): Promise<{ chatId?: string; error?: true }> {
  const session = await requirePartner();
  if (!session || session.isAdmin) return { error: true };
  const leads = (await getLeadsForCompany(session.estateCompanyId)).filter((l) => l.personId === personId);
  if (!leads.length) return { error: true };
  if (!leads.some((l) => l.kind === "own" || l.introApprovedAt || l.inChat)) return { error: true };
  const chatId = await openChatWith(session.estateCompanyId, leads);
  if (!chatId) return { error: true };
  await captureServer("chat_opened", { source: leads.some((l) => l.kind === "own") ? "own_request" : "area_request", lead_id: leads[0].id }, session);
  return { chatId };
}

/**
 * Writes to a renter first, about homes close to what they asked for. We check the homes again here and write the message,
 * so nothing else can be the first thing a renter gets. The database keeps the realtor from writing again until they answer.
 */
export async function writeAboutHomes(personId: string, homeIds: string[]): Promise<{ chatId?: string; error?: ChatErrorCode | "match" }> {
  const session = await requirePartner();
  if (!session || session.isAdmin) return { error: "failed" };
  if (typeof personId !== "string" || !Array.isArray(homeIds)) return { error: "failed" };
  const ids = [...new Set(homeIds)];
  const leads = (await getLeadsForCompany(session.estateCompanyId)).filter((l) => l.personId === personId);
  const close = leads.find((l) => l.kind === "similar")?.closeHomes ?? [];
  const homes = ids.flatMap((id) => close.find((h) => h.id === id) ?? []);
  if (!homes.length || homes.length !== ids.length || homes.length > MAX_FIRST_HOMES) return { error: "match" };
  const chatId = await openChatWith(session.estateCompanyId, leads);
  if (!chatId) return { error: "failed" };
  const sent = await sendRealtorMessage({
    companyId: session.estateCompanyId, userId: session.user.id, chatId, body: firstMessage(homes), homeId: homes[0].id,
  });
  await captureServer("chat_first_message", { chat_id: chatId, homes: homes.length, outcome: sent.error ?? "sent" }, session);
  if (!sent.messageId) return { error: sent.error ?? "failed" };
  const id = sent.messageId;
  after(() => emailAboutMessage(id));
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

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Suggests times for a viewing. `times` come from date fields and mean Da Nang time. */
export async function suggestViewing(input: { chatId: string; homeId: string; times: string[]; place: string }): Promise<{ error?: ChatErrorCode; found?: string }> {
  const session = await requirePartner();
  if (!session || session.isAdmin) return { error: "failed" };
  if (!UUID.test(String(input?.chatId)) || !UUID.test(String(input?.homeId)) || !Array.isArray(input.times)) return { error: "gone" };
  const times = input.times.slice(0, VIEWING_MAX_TIMES + 1).map((x) => viewingTime(String(x)));
  if (!times.length || times.some((x) => !x)) return { error: "times" };
  const result = await offerViewing({
    companyId: session.estateCompanyId, userId: session.user.id, chatId: input.chatId, homeId: input.homeId, times: times as string[], place: String(input.place ?? ""),
  });
  if (result.messageId) {
    const id = result.messageId;
    after(() => emailAboutMessage(id));
  }
  await captureServer("chat_viewing_offered", { chat_id: input.chatId, times: times.length, outcome: result.error ?? "sent" }, session);
  return { error: result.error, found: result.found };
}

export async function cancelViewing(viewingId: string): Promise<{ error?: ChatErrorCode }> {
  const session = await requirePartner();
  if (!session || session.isAdmin) return { error: "failed" };
  if (!UUID.test(String(viewingId))) return { error: "gone" };
  const result = await cancelCompanyViewing(session.estateCompanyId, session.user.id, viewingId);
  if (result.messageId) {
    const id = result.messageId;
    after(() => emailAboutMessage(id));
  }
  await captureServer("chat_viewing_cancelled", { outcome: result.error ?? "sent" }, session);
  return { error: result.error };
}
