import type { SupabaseClient } from "@supabase/supabase-js";

const API = "https://api.peec.ai/customer/v1";
const PROJECT = "or_0d4915c9-1777-4880-a051-dc0961ef1386";
const CHATGPT = "openai-0";
/** Tag on the questions that do not name us. The others get us cited almost by themselves. */
const NON_BRANDED = "tg_2265c14d-ec9a-41db-80de-e355b9e595ab";
const DOMAIN = "danangexpatrentals.com";
const DAYS = 30;

type Topics = { data: { id: string; name: string }[] };
type Domains = { data: { domain: string; topic?: { id: string }; cited_chat_count: number; total_chat_count: number }[] };

async function peec<T>(key: string, path: string, body?: object): Promise<T> {
  const response = await fetch(`${API}${path}?project_id=${PROJECT}`, {
    method: body ? "POST" : "GET",
    headers: { "x-api-key": key, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Peec ${path}: ${response.status}`);
  return (await response.json()) as T;
}

/**
 * Saves how often ChatGPT cites us per topic over the last 30 days (supabase/93-platform-ai-topics.sql).
 * Null without PEEC_API_KEY; a read-only key is enough. The page then keeps the last numbers, with their dates.
 */
export async function savePlatformAiTopics(service: SupabaseClient): Promise<number | null> {
  const key = process.env.PEEC_API_KEY?.trim();
  if (!key) return null;
  const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);
  const [first, last] = [day(DAYS), day(1)];
  const [topics, report] = await Promise.all([
    peec<Topics>(key, "/topics"),
    peec<Domains>(key, "/reports/domains", {
      start_date: first,
      end_date: last,
      dimensions: ["topic_id"],
      filters: [
        { field: "model_channel_id", operator: "in", values: [CHATGPT] },
        { field: "tag_id", operator: "in", values: [NON_BRANDED] },
      ],
      having: [{ field: "domain", operator: "in", values: [DOMAIN] }],
    }),
  ]);
  const names = new Map(topics.data.map((t) => [t.id, t.name]));
  const now = new Date().toISOString();
  const rows = report.data.flatMap((r) => {
    const name = r.topic && names.get(r.topic.id);
    if (!r.topic || !name || r.domain !== DOMAIN || !(r.total_chat_count > 0)) return [];
    return [{ topic_id: r.topic.id, topic: name, answers: r.total_chat_count, cited: r.cited_chat_count, first_day: first, last_day: last, updated_at: now }];
  });
  if (!rows.length) throw new Error("Peec returned no topics");
  const { error } = await service.from("platform_ai_topics").upsert(rows);
  if (error) throw new Error(error.message);
  // Topics that are gone from Peec, so all rows cover the same days.
  const { error: old } = await service.from("platform_ai_topics").delete().lt("updated_at", now);
  if (old) throw new Error(old.message);
  return rows.length;
}
