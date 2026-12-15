export type ParsedChatMessage = { at: string; direction: "outbound" | "inbound"; body: string; sender: string };

const LINE_BRACKET =
  /^\[(\d{1,2})[./](\d{1,2})[./](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s?([AP]M))?\]\s+([^:]+?):\s?(.*)$/i;
const LINE_DASH =
  /^(\d{1,2})[./](\d{1,2})[./](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s?([AP]M))?\s+-\s+([^:]+?):\s?(.*)$/i;

const norm = (s: string) => s.replace(/^~/, "").replace(/\s+/g, " ").trim().toLowerCase();

/**
 * Reads a WhatsApp "export chat" / copied chat. Dates are day first (15.12.26 or 15/12/2026) and
 * are taken as the time zone of the machine this runs on (the browser). Lines from `myName`
 * are outbound, everything else inbound. Multi-line messages are joined.
 */
export function parseWhatsAppChat(text: string, myName: string): ParsedChatMessage[] {
  const me = norm(myName);
  const out: ParsedChatMessage[] = [];
  for (const rawLine of text.replace(/[‎‏ ]/g, " ").split(/\r?\n/)) {
    const line = rawLine.replace(/\s+$/, "");
    const m = line.match(LINE_BRACKET) ?? line.match(LINE_DASH);
    if (!m) {
      if (out.length && line.trim()) out[out.length - 1].body += `\n${line}`;
      else if (out.length && !line.trim()) out[out.length - 1].body += "\n";
      continue;
    }
    const [, d, mo, y, hh, mi, ss, ampm, sender, body] = m;
    let hour = Number(hh);
    if (ampm) hour = (hour % 12) + (ampm.toUpperCase() === "PM" ? 12 : 0);
    const year = y.length === 2 ? 2000 + Number(y) : Number(y);
    const when = new Date(year, Number(mo) - 1, Number(d), hour, Number(mi), Number(ss ?? 0));
    if (Number.isNaN(when.getTime())) continue;
    out.push({
      at: when.toISOString(),
      direction: norm(sender) === me ? "outbound" : "inbound",
      body,
      sender: sender.replace(/^~/, "").trim(),
    });
  }
  return out.map((m) => ({ ...m, body: m.body.trim() })).filter((m) => m.body);
}
