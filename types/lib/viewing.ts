import { chatTime, type ChatMessage } from "./chat";

/** Viewings in the chat (supabase/88-chat-viewings.sql). All times are shown in Da Nang time. */

export type ViewingEvent = "offer" | "confirm" | "decline" | "cancel";
export type ChatViewing = {
  id: string;
  /** What this message did. */
  event: ViewingEvent;
  /** Where the viewing stands now. */
  status: "offered" | "confirmed" | "declined" | "cancelled";
  times: string[];
  chosen: string | null;
  place: string | null;
};

export const VIEWING_MAX_TIMES = 3;
export const VIEWING_MINUTES = 30;

/** "Fri, 2 Jan, 17:30" */
export function viewingWhen(iso: string, vi: boolean): string {
  const day = new Date(iso).toLocaleDateString(vi ? "vi-VN" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Ho_Chi_Minh" });
  return `${day}, ${chatTime(iso)}`;
}

/** What someone typed into a date and time field, read as Da Nang time. Null when it is not a time. */
export function viewingTime(local: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const at = new Date(`${local}:00+07:00`);
  return Number.isNaN(at.getTime()) ? null : at.toISOString();
}

export const viewingPassed = (iso: string) => Date.parse(iso) <= Date.now();

/** The next confirmed viewing in a chat, and the message that offered it. It stays until an hour after it starts. */
export function nextViewing(messages: ChatMessage[]): { viewing: ChatViewing & { chosen: string }; offer: ChatMessage } | null {
  const open = messages.filter((m) => m.viewing?.event === "offer" && m.viewing.status === "confirmed" && m.viewing.chosen && Date.parse(m.viewing.chosen) > Date.now() - 3_600_000);
  open.sort((a, b) => Date.parse(a.viewing!.chosen!) - Date.parse(b.viewing!.chosen!));
  return open[0] ? { viewing: open[0].viewing as ChatViewing & { chosen: string }, offer: open[0] } : null;
}

export type CalendarEntry = { id: string; title: string; start: string; place: string | null; details: string };

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
const span = (start: string) => [stamp(Date.parse(start)), stamp(Date.parse(start) + VIEWING_MINUTES * 60_000)];

export function googleCalendarUrl(e: CalendarEntry): string {
  const q = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: span(e.start).join("/"), details: e.details, location: e.place ?? "" });
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** A calendar file, which Apple Calendar, Outlook and most others open. Reminds one hour before. */
export function calendarFile(e: CalendarEntry): string {
  const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n|\r/g, "\\n");
  // Lines may hold 75 bytes. A character is never cut in two.
  const fold = (line: string) => {
    const out: string[] = [];
    let part = "", size = 0;
    for (const c of line) {
      const n = new TextEncoder().encode(c).length;
      if (size + n > 74) {
        out.push(part);
        part = " ";
        size = 1;
      }
      part += c;
      size += n;
    }
    return [...out, part].join("\r\n");
  };
  const [from, to] = span(e.start);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Da Nang Expat Rentals//Viewings//EN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:viewing-${e.id}@danangexpatrentals.com`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${from}`, `DTEND:${to}`,
    `SUMMARY:${esc(e.title)}`, ...(e.place ? [`LOCATION:${esc(e.place)}`] : []), `DESCRIPTION:${esc(e.details)}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.title)}`, "TRIGGER:-PT1H", "END:VALARM", "END:VEVENT", "END:VCALENDAR", "",
  ].map(fold).join("\r\n");
}

export const CALENDAR_HEADERS = {
  "content-type": "text/calendar; charset=utf-8",
  "content-disposition": 'inline; filename="viewing.ics"',
  "cache-control": "no-store",
};
