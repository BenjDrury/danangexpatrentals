/**
 * Claude and ChatGPT call our MCP server from their own computers, so many people share one address.
 * We recognise those addresses to give each a higher limit. This only sets limits; it grants no access.
 */
export type Assistant = "Claude" | "ChatGPT";

// https://platform.claude.com/docs/en/api/ip-addresses (outbound)
const CLAUDE_RANGES = ["160.79.104.0/21", "153.61.208.0/20"];
// https://developers.openai.com/api/docs/guides/ip-addresses ("ChatGPT integrations"); it changes, so we read it daily.
const CHATGPT_RANGES_URL = "https://openai.com/chatgpt-connectors.json";

function toInt(ip: string): number | null {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) return null;
  return parts.reduce((n, p) => n * 256 + p, 0);
}

export function inRange(ip: string, cidr: string): boolean {
  const [base, bits] = cidr.split("/");
  const a = toInt(ip);
  const b = toInt(base);
  const size = 2 ** (32 - Number(bits));
  return a != null && b != null && Number.isFinite(size) && Math.floor(a / size) === Math.floor(b / size);
}

async function chatGptRanges(): Promise<string[]> {
  try {
    const res = await fetch(CHATGPT_RANGES_URL, { next: { revalidate: 86_400 }, signal: AbortSignal.timeout(2000) });
    if (!res.ok) return [];
    const data = (await res.json()) as { prefixes?: { ipv4Prefix?: string }[] };
    return (data.prefixes ?? []).flatMap((p) => p.ipv4Prefix ?? []);
  } catch {
    return []; // The normal limit applies.
  }
}

export async function assistantAt(ip: string): Promise<Assistant | null> {
  if (toInt(ip) == null) return null;
  if (CLAUDE_RANGES.some((r) => inRange(ip, r))) return "Claude";
  if ((await chatGptRanges()).some((r) => inRange(ip, r))) return "ChatGPT";
  return null;
}
