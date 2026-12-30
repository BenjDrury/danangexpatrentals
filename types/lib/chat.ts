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
