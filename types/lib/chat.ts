import type { ChatViewing } from "./viewing";

/** Chat between a renter and a realtor: what both apps show, and what a realtor may not send. */

export type ChatHome = { title: string; image: string | null; price: string; live: boolean; href: string | null };

export type ChatMessage = {
  id: string;
  createdAt: string;
  sender: "renter" | "realtor";
  body: string;
  /** Set when this is a request the renter sent from a listing, not a typed message. */
  request: { budget: string | null; moveDate: string | null; stay: string | null } | null;
  home: ChatHome | null;
  /** The saved translation in the language the reader picked, if someone asked for it before. */
  translation?: string | null;
  /** Set when this message suggests, confirms, declines or cancels a viewing. */
  viewing?: ChatViewing | null;
};

/** What a message can be translated into: the languages of our site. The database has the same list. */
export const CHAT_LANGS = ["en", "vi", "ko", "ru", "zh", "fr", "de", "es"] as const;
export type ChatLang = (typeof CHAT_LANGS)[number];
export const isChatLang = (v: unknown): v is ChatLang => (CHAT_LANGS as readonly unknown[]).includes(v);

export type ChatTranslateError = "busy" | "limit" | "gone" | "unavailable" | "failed";

export const CHAT_MAX = 2000;

const OWN_LINK = /(?<![\w.@/-])(?:https?:\/\/)?(?:www\.)?danangexpatrentals\.com(?=$|[\s/?#,!)]|\.(?:\s|$))(\/[^\s?#]*)?(?:[?#]\S*)?/gi;
const EMAIL = /[^\s@]+\s?(?:@|\(at\)|\[at\])\s?[^\s@]+\.[a-z]{2,}/i;
/** Vietnamese numbers, also with dots, dashes or a space between every digit. */
const VN_PHONE = /(?<!\d)(?<!\d[.,])(?:\+?\s?84|0)(?:[\s.\-()]*\d){9,10}(?!\d)/;
const ABROAD_PHONE = /(?:\+|(?<!\d)00)[\s.\-()]*[1-9](?:[\s.\-()]*\d){7,14}/;
/** "15.01.2027", "5/1", "2026-12-30": a range of dates has as many digits as a phone number. */
const DATE = /(?<!\d)(?:20\d{2}-\d{1,2}-\d{1,2}|(?:0?[1-9]|[12]\d|3[01])[./-](?:0?[1-9]|1[0-2])[./-](?:20)?\d{2})(?![./-]?\d)/g;
/** "12,000,000", "8.500.000": thousands, so a price. */
const MONEY = /(?<!\d)[1-9]\d{0,2}(?:([.,\s])\d{3})(?:\1\d{3})*(?!\d)/g;
const LONG_NUMBER = /(?<!\d)\d{9,}(?!\d)(?!\s?(?:vnd|vnđ|đ|dong|đồng))/i;
const LINK = /(?:https?:\/\/|www\.)\S+|(?<![\w@.])[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|vn|net|org|me|io|co|app|link|ly|gg|info|site|page)(?![\w-])\S*/i;
const HANDLE = /(?<!\S)@[\w.]{3,}/;

/**
 * The first phone number, email address, account name or link to another site in a text, or null.
 * It stops what people normally type; someone who spells a number out in words still gets through.
 */
export function findContact(text: string): string | null {
  const plain = text.normalize("NFKC").replace(/[\u200b-\u200f\u2060\ufeff]/g, "");
  // Our own links are fine, but not as a place to hide a number.
  const rest = plain.replace(OWN_LINK, (_, path: string | undefined) => (path && /0[35789]\d{8}|84[35789]\d{8}/.test(path) ? path : " ")).replace(DATE, " ; ");
  for (const re of [EMAIL, VN_PHONE, ABROAD_PHONE]) {
    const hit = rest.match(re);
    if (hit) return hit[0].trim();
  }
  const noMoney = rest.replace(MONEY, " ");
  for (const re of [LONG_NUMBER, LINK, HANDLE]) {
    const hit = noMoney.match(re);
    if (hit) return hit[0].trim();
  }
  return null;
}

/** The listing a text links to: the last part of the first danangexpatrentals.com/apartments/… address in it. */
export function listingRef(text: string): string | null {
  return text.match(/danangexpatrentals\.com\/(?:[a-z]{2}\/)?apartments\/([\w-]{3,200})/i)?.[1] ?? null;
}

/** Splits a text so links to our own site can be shown as links. Nothing else becomes one. */
export function chatParts(text: string): { text: string; href?: string }[] {
  const parts: { text: string; href?: string }[] = [];
  let at = 0;
  for (const m of text.matchAll(/(?:https?:\/\/)?(?:www\.)?danangexpatrentals\.com(?:\/[^\s]*)?/gi)) {
    // "notdanangexpatrentals.com" is someone else's site.
    if (m.index > 0 && /[\w.@/-]/.test(text[m.index - 1])) continue;
    if (/^[\w.:@-]/.test(text.slice(m.index + m[0].length))) continue;
    if (m.index > at) parts.push({ text: text.slice(at, m.index) });
    const shown = m[0].replace(/[).,!?;:]+$/, "");
    parts.push({ text: shown, href: `https://${shown.replace(/^https?:\/\//i, "")}` });
    at = m.index + shown.length;
  }
  if (at < text.length) parts.push({ text: text.slice(at) });
  return parts;
}

/* ---------- how a chat is shown ---------- */

const ZONE = "Asia/Ho_Chi_Minh";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: ZONE });

export const chatTime = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: ZONE });

/** "Today", "Yesterday" or "30 Dec", in Da Nang. */
export function chatDay(iso: string, vi: boolean): string {
  const day = new Date(iso);
  const key = dayKey(day);
  if (key === dayKey(new Date())) return vi ? "Hôm nay" : "Today";
  if (key === dayKey(new Date(Date.now() - 86_400_000))) return vi ? "Hôm qua" : "Yesterday";
  return day.toLocaleDateString(vi ? "vi-VN" : "en-GB", { day: "numeric", month: "short", timeZone: ZONE });
}

/** For the list of chats: the time today, else the day. */
export const chatWhen = (iso: string, vi: boolean) => (dayKey(new Date(iso)) === dayKey(new Date()) ? chatTime(iso) : chatDay(iso, vi));

/** Messages one person sends within 5 minutes belong together: the time goes under the last one. */
export function chatLayout<T extends { sender: string; createdAt: string }>(messages: T[]): { message: T; newDay: boolean; first: boolean; last: boolean }[] {
  const day = messages.map((m) => dayKey(new Date(m.createdAt)));
  const joined = (i: number) =>
    i > 0 && i < messages.length && day[i] === day[i - 1] && messages[i].sender === messages[i - 1].sender &&
    Date.parse(messages[i].createdAt) - Date.parse(messages[i - 1].createdAt) < 5 * 60_000;
  return messages.map((message, i) => ({ message, newDay: day[i] !== day[i - 1], first: !joined(i), last: !joined(i + 1) }));
}

const ENGLISH = new Set(
  "is are was you your and yes hi hello it its for my we this that of have has would could will please thanks thank ok i i'm what when how where still free available tomorrow today not but with from at".split(" "),
);

/** Whether a message clearly needs no translation into this language. When in doubt: false, so people can still ask for it. */
export function alreadyIn(text: string, lang: ChatLang): boolean {
  const plain = text.replace(/(?:https?:\/\/|www\.)\S+/g, " ").toLowerCase();
  if (!/\p{L}/u.test(plain)) return true;
  switch (lang) {
    case "vi": return /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/.test(plain.normalize("NFC"));
    case "ko": return /\p{Script=Hangul}/u.test(plain);
    case "zh": return /\p{Script=Han}/u.test(plain) && !/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(plain);
    case "ru": return /\p{Script=Cyrillic}/u.test(plain);
    case "en": {
      if (/[^\x00-\x7f]/.test(plain.replace(/[^\p{L}]/gu, ""))) return false;
      const words = plain.match(/[a-z']+/g) ?? [];
      const known = words.filter((w) => ENGLISH.has(w)).length;
      return known >= Math.max(1, words.length * 0.2);
    }
    default: return false;
  }
}
