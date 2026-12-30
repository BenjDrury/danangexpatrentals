import "server-only";
import { listingPriceLabel, type CalendarEntry, type ChatLang, type ChatMessage, type ChatViewing } from "types";
import { apartmentPath } from "@/lib/area-utils";
import { getSiteUrl } from "@/lib/seo";
import { validityPublicCutoffIso } from "@/lib/listing-validity";
import { createRenterClient } from "@/lib/renter/session";

/** The signed-in renter's chats with realtors. The database picks them by their confirmed email (supabase/83-chat.sql). */

export type RenterChat = {
  id: string;
  /** Live-update channel. It only says "something new". */
  topic: string;
  company: string;
  photo: string | null;
  lastMessageAt: string;
  lastText: string;
  lastSender: "renter" | "realtor";
  lastIsRequest: boolean;
  unread: number;
  stopped: boolean;
  /** The realtor can already see this renter's contact details: from a request sent before 84-chat-first.sql, or because we introduced them. */
  knowsContact: boolean;
};

type ChatRow = {
  id: string; topic: string; company_name: string; company_photo: string | null; last_message_at: string; last_body: string | null;
  last_sender: "renter" | "realtor"; last_is_request: boolean; last_title: string | null; unread: number; stopped: boolean; knows_contact: boolean;
};

const clean = (title: string) => title.replace(/\*+/g, "").replace(/\s+/g, " ").trim();

/** Newest first; null when they could not be loaded. */
export async function getMyChats(): Promise<RenterChat[] | null> {
  const supabase = await createRenterClient();
  const { data, error } = await supabase.rpc("my_chats");
  if (error) {
    console.error("my_chats:", error.message);
    return null;
  }
  return (data as ChatRow[]).map((c) => ({
    id: c.id,
    topic: c.topic,
    company: c.company_name,
    photo: c.company_photo,
    lastMessageAt: c.last_message_at,
    lastText: c.last_body || (c.last_title ? clean(c.last_title) : ""),
    lastSender: c.last_sender,
    lastIsRequest: c.last_is_request,
    unread: c.unread,
    stopped: c.stopped,
    knowsContact: c.knows_contact,
  }));
}

type MessageRow = {
  id: string; created_at: string; sender: "renter" | "realtor"; body: string; is_request: boolean;
  budget_range: string | null; move_date: string | null; length_of_stay: string | null;
  apartment_id: string | null; title: string | null; public_slug: string | null; main_image: string | null;
  price: number | null; price_display: string | null; price_amount: number | null; price_currency: "USD" | "VND" | null;
  price_usd: number | null; price_vnd: number | null; is_live: boolean; translation: string | null; viewing: ChatViewing | null;
};

/** One chat, oldest message first. Marks it as read, so call it only when the renter looks at it. */
export async function getMyChatMessages(chatId: string, lang?: ChatLang): Promise<ChatMessage[] | null> {
  const supabase = await createRenterClient();
  const { data, error } = await supabase.rpc("my_chat_messages", { p_chat: chatId, p_cutoff: validityPublicCutoffIso(), p_lang: lang ?? null });
  if (error) {
    console.error("my_chat_messages:", error.message);
    return null;
  }
  return (data as MessageRow[]).map((m) => ({
    id: m.id,
    createdAt: m.created_at,
    sender: m.sender,
    body: m.body,
    translation: m.translation,
    viewing: m.viewing,
    request: m.is_request ? { budget: m.budget_range, moveDate: m.move_date, stay: m.length_of_stay } : null,
    home:
      m.apartment_id && m.title
        ? {
            title: clean(m.title),
            image: m.main_image || null,
            price: listingPriceLabel({
              price: m.price ?? 0, price_display: m.price_display ?? "", price_amount: m.price_amount,
              price_currency: m.price_currency, price_usd: m.price_usd, price_vnd: m.price_vnd,
            }),
            live: m.is_live,
            href: m.is_live ? apartmentPath({ id: m.apartment_id, title: m.title, public_slug: m.public_slug }) : null,
          }
        : null,
  }));
}

/** A confirmed viewing of the signed-in renter, for their calendar. */
export async function getMyViewing(viewingId: string): Promise<CalendarEntry | null> {
  const supabase = await createRenterClient();
  const { data, error } = await supabase
    .rpc("my_viewing", { p_viewing: viewingId })
    .maybeSingle<{ chat_id: string; starts_at: string; place: string | null; title: string | null; company_name: string }>();
  if (error) console.error("my_viewing:", error.message);
  if (!data) return null;
  return {
    id: viewingId,
    title: `Viewing: ${data.title ? clean(data.title) : "home in Da Nang"}`,
    start: data.starts_at,
    place: data.place,
    details: `With ${data.company_name}. Chat: ${getSiteUrl()}/messages/${data.chat_id}`,
  };
}
