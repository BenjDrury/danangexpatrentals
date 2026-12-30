import { findContact, listingPriceLabel, listingRef, type ChatLang, type ChatMessage, type ChatViewing, type ViewingEvent } from "types";
import type { LeadStatus } from "@/lib/lead-status";
import { validityPublicCutoffIso } from "@/lib/listing-validity";
import { apartmentPublicUrl } from "@/lib/public-url";
import { scrubContact } from "@/lib/scrub-contact";
import { getServiceRoleClient } from "@/lib/supabase/server";

/**
 * A company's chats with renters (supabase/83-chat.sql). Callers pass the company of the signed-in person, and
 * every query here filters by it. The renter's email address never leaves this file.
 */

export type ChatLead = { id: string; name: string; status: LeadStatus };

export type ChatSummary = {
  id: string;
  /** Live-update channel. It only says "something new". */
  topic: string;
  /** The lead in the contacts: what the realtor calls them, and where they stand. */
  lead: ChatLead | null;
  /** What this renter is looking for, or the home they asked about. */
  about: string | null;
  lastMessageAt: string | null;
  lastText: string;
  lastSender: "renter" | "realtor" | null;
  lastIsRequest: boolean;
  unread: number;
  stopped: boolean;
};

export type ChatErrorCode = "contact" | "empty" | "long" | "busy" | "gone" | "stopped" | "wait" | "failed" | "times" | "many" | "done";

const CHAT_COLUMNS = "id, topic, looking_for, last_message_at, realtor_read_at, renter_stopped_at, renter_last_wrote_at, partner_contacts ( id, name, lead_status )";
type ChatRow = {
  id: string;
  topic: string;
  looking_for: string | null;
  last_message_at: string | null;
  realtor_read_at: string | null;
  renter_stopped_at: string | null;
  renter_last_wrote_at: string | null;
  partner_contacts: LeadRow | LeadRow[] | null;
};
type LastRow = { chat_id: string; created_at: string; sender: "renter" | "realtor"; body: string; lead_id: string | null; apartments: { title: string } | { title: string }[] | null };

type LeadRow = { id: string; name: string; lead_status: LeadStatus };
const toLead = (rows: LeadRow | LeadRow[] | null): ChatLead | null => {
  const r = [rows].flat()[0];
  return r ? { id: r.id, name: r.name, status: r.lead_status } : null;
};

const isUnread = (chat: Pick<ChatRow, "realtor_read_at">, at: string) =>
  !chat.realtor_read_at || Date.parse(at) > Date.parse(chat.realtor_read_at);

/** Newest first. A chat opened but never written in is left out. */
export async function listChats(companyId: string): Promise<ChatSummary[]> {
  const service = getServiceRoleClient();
  if (!service) return [];
  const { data } = await service
    .from("chats")
    .select(CHAT_COLUMNS)
    .eq("estate_company_id", companyId)
    .not("last_message_at", "is", null)
    .order("last_message_at", { ascending: false })
    .limit(100);
  const chats = (data ?? []) as ChatRow[];
  if (!chats.length) return [];
  const { data: rows } = await service
    .from("chat_messages")
    .select("chat_id, created_at, sender, body, lead_id, apartments ( title )")
    .in("chat_id", chats.map((c) => c.id))
    .order("created_at", { ascending: false })
    .limit(1000);
  const byChat = new Map<string, LastRow[]>();
  for (const m of (rows ?? []) as LastRow[]) byChat.set(m.chat_id, [...(byChat.get(m.chat_id) ?? []), m]);
  return chats.map((c) => {
    const messages = byChat.get(c.id) ?? [];
    const last = messages[0];
    const title = (m: LastRow | undefined) => [m?.apartments].flat()[0]?.title ?? null;
    return {
      id: c.id,
      topic: c.topic,
      lead: toLead(c.partner_contacts),
      about: title(messages.find((m) => m.lead_id)) ?? c.looking_for,
      lastMessageAt: c.last_message_at,
      lastText: (last?.body || title(last) || "").slice(0, 200),
      lastSender: last?.sender ?? null,
      lastIsRequest: !!last?.lead_id,
      unread: messages.filter((m) => m.sender === "renter" && isUnread(c, m.created_at)).length,
      stopped: !!c.renter_stopped_at,
    };
  });
}

type MessageRow = {
  id: string;
  created_at: string;
  sender: "renter" | "realtor";
  body: string;
  lead_id: string | null;
  viewing_event: ViewingEvent | null;
  chat_viewings: Omit<ChatViewing, "event"> | null;
  chat_translations: { lang: string; body: string | null }[];
  leads: { budget_range: string | null; move_date: string | null; length_of_stay: string | null } | null;
  apartments: {
    id: string; title: string; public_slug: string | null; main_image: string | null; status: string | null; last_validity_check: string | null; price: number | null;
    price_display: string | null; price_amount: number | null; price_currency: "USD" | "VND" | null; price_usd: number | null; price_vnd: number | null;
  } | null;
};

export type OpenChat = {
  id: string;
  topic: string;
  lead: ChatLead | null;
  lookingFor: string | null;
  stopped: boolean;
  /** The company wrote first and the renter has not answered yet, so it cannot write again. */
  waiting: boolean;
  messages: ChatMessage[];
};

/**
 * One chat with its newest 300 messages, oldest first. `markRead` is false when an admin looks along.
 * With `lang`, the renter's messages carry the translation someone here asked for before.
 */
export async function getChat(companyId: string, chatId: string, markRead: boolean, lang?: ChatLang): Promise<OpenChat | null> {
  const service = getServiceRoleClient();
  if (!service) return null;
  const { data: chat } = await service
    .from("chats")
    .select(CHAT_COLUMNS)
    .eq("id", chatId)
    .eq("estate_company_id", companyId)
    .maybeSingle<ChatRow>();
  if (!chat) return null;
  const { data } = await service
    .from("chat_messages")
    .select(
      "id, created_at, sender, body, lead_id, viewing_event, chat_viewings ( id, status, times, chosen, place ), chat_translations ( lang, body ), leads ( budget_range, move_date, length_of_stay ), apartments ( id, title, public_slug, main_image, status, last_validity_check, price, price_display, price_amount, price_currency, price_usd, price_vnd )",
    )
    .eq("chat_id", chatId)
    .order("created_at", { ascending: false })
    .limit(300);
  const rows = ((data ?? []) as unknown as MessageRow[]).reverse();
  if (markRead && chat.last_message_at && isUnread(chat, chat.last_message_at)) {
    // Up to the last message we really return: one that arrives in between stays unread.
    await service.from("chats").update({ realtor_read_at: rows.at(-1)?.created_at ?? chat.last_message_at }).eq("id", chatId);
  }
  const cutoff = Date.parse(validityPublicCutoffIso());
  return {
    id: chat.id,
    topic: chat.topic,
    lead: toLead(chat.partner_contacts),
    lookingFor: chat.looking_for,
    stopped: !!chat.renter_stopped_at,
    waiting: !chat.renter_last_wrote_at && rows.length > 0,
    messages: rows.map((m) => {
      const a = m.apartments;
      const live = a?.status === "available" && Date.parse(a.last_validity_check ?? "") >= cutoff;
      return {
        id: m.id,
        createdAt: m.created_at,
        sender: m.sender,
        body: m.body,
        translation: m.sender === "renter" ? (m.chat_translations.find((x) => x.lang === lang)?.body ?? null) : null,
        viewing: m.chat_viewings && m.viewing_event ? { ...m.chat_viewings, event: m.viewing_event } : null,
        request: m.lead_id
          ? {
              budget: scrubContact(m.leads?.budget_range, 80),
              moveDate: scrubContact(m.leads?.move_date, 80),
              stay: scrubContact(m.leads?.length_of_stay, 80),
            }
          : null,
        home: a
          ? {
              title: a.title,
              image: a.main_image || null,
              price: listingPriceLabel({
                price: a.price ?? 0, price_display: a.price_display ?? "", price_amount: a.price_amount,
                price_currency: a.price_currency, price_usd: a.price_usd, price_vnd: a.price_vnd,
              }),
              live,
              href: live ? apartmentPublicUrl(a.id, a.public_slug) : null,
            }
          : null,
      };
    }),
  };
}

/** The company's own homes that are on the site, to share in a chat. */
export async function listShareableHomes(companyId: string): Promise<{ id: string; title: string }[]> {
  const service = getServiceRoleClient();
  if (!service) return [];
  const { data } = await service
    .from("apartments")
    .select("id, title")
    .eq("estate_company_id", companyId)
    .eq("status", "available")
    .gte("last_validity_check", validityPublicCutoffIso())
    .order("updated_at", { ascending: false })
    .limit(200);
  return (data ?? []) as { id: string; title: string }[];
}

/** Opens (or finds) the company's chat with the person who sent these requests. Null: they left no email address. */
export async function openChat(companyId: string, leadIds: string[], lookingFor: string | null): Promise<string | null> {
  const service = getServiceRoleClient();
  if (!service || !leadIds.length) return null;
  const { data } = await service
    .from("leads")
    .select("email")
    .in("id", leadIds)
    .not("email", "is", null)
    .order("created_at", { ascending: false })
    .limit(1);
  const email = data?.[0]?.email as string | undefined;
  if (!email) return null;
  const { data: id, error } = await service.rpc("chat_open", { p_email: email, p_company: companyId, p_looking_for: lookingFor });
  if (error) console.error("chat_open:", error.message);
  return (id as string | null) ?? null;
}

/** Sends what a realtor typed. Refuses contact details: that is the rule of this chat. */
export async function sendRealtorMessage(input: {
  companyId: string;
  userId: string;
  chatId: string;
  body: string;
  homeId: string | null;
}): Promise<{ messageId?: string; error?: ChatErrorCode; found?: string }> {
  const service = getServiceRoleClient();
  if (!service) return { error: "failed" };
  const found = findContact(input.body);
  if (found) return { error: "contact", found };
  const { data: chat } = await service
    .from("chats").select("id").eq("id", input.chatId).eq("estate_company_id", input.companyId).maybeSingle();
  if (!chat) return { error: "gone" };

  let homeId: string | null = null;
  if (input.homeId) {
    const { data } = await service
      .from("apartments").select("id").eq("id", input.homeId).eq("estate_company_id", input.companyId).maybeSingle();
    homeId = (data?.id as string | undefined) ?? null;
  } else {
    // A pasted link to any home on our site shows that home below the message.
    const ref = listingRef(input.body);
    if (ref) {
      const { data } = await service.from("public_listings").select("id").eq(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(ref) ? "id" : "public_slug", ref).limit(1).maybeSingle();
      homeId = (data?.id as string | undefined) ?? null;
    }
  }
  const { data, error } = await service
    .rpc("chat_add", { p_chat: input.chatId, p_sender: "realtor", p_user: input.userId, p_body: input.body, p_apartment: homeId })
    .single<{ outcome: string; message_id: string | null }>();
  if (error || !data) {
    console.error("chat_add:", error?.message);
    return { error: "failed" };
  }
  return data.outcome === "sent" ? { messageId: data.message_id! } : { error: data.outcome as ChatErrorCode };
}

/** Suggests up to 3 times for a viewing of one of the company's homes. `times` are ISO dates. */
export async function offerViewing(input: {
  companyId: string;
  userId: string;
  chatId: string;
  homeId: string;
  times: string[];
  place: string;
}): Promise<{ messageId?: string; error?: ChatErrorCode; found?: string }> {
  const service = getServiceRoleClient();
  if (!service) return { error: "failed" };
  // The place is shown to the renter, so the rule for messages counts here too.
  const found = findContact(input.place);
  if (found) return { error: "contact", found };
  const { data, error } = await service
    .rpc("chat_offer_viewing", {
      p_chat: input.chatId, p_company: input.companyId, p_user: input.userId, p_apartment: input.homeId, p_times: input.times, p_place: input.place.trim().slice(0, 200),
    })
    .single<{ outcome: string; message_id: string | null }>();
  if (error || !data) {
    console.error("chat_offer_viewing:", error?.message);
    return { error: "failed" };
  }
  return data.outcome === "sent" ? { messageId: data.message_id! } : { error: data.outcome as ChatErrorCode };
}

/** A viewing in one of the company's chats, or null. */
export async function getCompanyViewing(companyId: string, viewingId: string) {
  const service = getServiceRoleClient();
  if (!service) return null;
  const { data } = await service
    .from("chat_viewings")
    .select("id, chat_id, status, chosen, place, apartments ( title ), chats!inner ( estate_company_id )")
    .eq("id", viewingId)
    .eq("chats.estate_company_id", companyId)
    .maybeSingle();
  if (!data) return null;
  const title = ([data.apartments].flat()[0] as { title: string } | undefined)?.title ?? null;
  return { id: data.id as string, chatId: data.chat_id as string, status: data.status as ChatViewing["status"], chosen: data.chosen as string | null, place: data.place as string | null, title };
}

/** Takes back suggested times, or cancels a confirmed viewing. */
export async function cancelCompanyViewing(companyId: string, userId: string, viewingId: string): Promise<{ messageId?: string; error?: ChatErrorCode }> {
  const service = getServiceRoleClient();
  if (!service || !(await getCompanyViewing(companyId, viewingId))) return { error: "gone" };
  const { data, error } = await service
    .rpc("chat_viewing_step", { p_viewing: viewingId, p_sender: "realtor", p_user: userId, p_event: "cancel", p_time: null })
    .single<{ outcome: string; message_id: string | null }>();
  if (error || !data) {
    console.error("chat_viewing_step:", error?.message);
    return { error: "failed" };
  }
  return data.outcome === "sent" ? { messageId: data.message_id! } : { error: data.outcome as ChatErrorCode };
}
