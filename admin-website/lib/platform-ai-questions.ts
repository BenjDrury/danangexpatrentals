import type { SupabaseClient } from "@supabase/supabase-js";

const API = "https://api.peec.ai/customer/v1";
const PROJECT = "or_0d4915c9-1777-4880-a051-dc0961ef1386";
const CHATGPT = "openai-0";
/** Tag on the questions that do not name us. The others get us cited almost by themselves. */
const NON_BRANDED = "tg_2265c14d-ec9a-41db-80de-e355b9e595ab";
const DOMAIN = "danangexpatrentals.com";
const DAYS = 30;

/** Peec's topics with questions about finding a home: listings, rental services, and safe renting. */
const TOPICS = ["to_c1b3cd28-edc8-4509-a06d-61cb9389bd1f", "to_66f0e842-9485-47c7-831b-04d3e1f1aafc", "to_00da7271-e710-4294-9237-7bae88c4c290"];
/** Questions in those topics about something else than finding a home. */
const OTHER = /scam|fraud|fake|red flag|verif|legal|legit|lease|contract|deposit|landlord|electricity|neighbou?rhood/i;
/** Fewer answers than this say little. */
const MIN_ANSWERS = 10;
const SHOWN = 6;

type Prompts = { data: { id: string; messages: { content: string }[] }[] };
type Domains = { data: { domain: string; prompt?: { id: string }; cited_chat_count: number; total_chat_count: number }[] };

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
 * Saves the questions about finding a home where ChatGPT cites us most (supabase/95-platform-ai-questions.sql).
 * Null without PEEC_API_KEY; a read-only key is enough. The page then keeps the last numbers, with their dates.
 */
export async function savePlatformAiQuestions(service: SupabaseClient): Promise<number | null> {
  const key = process.env.PEEC_API_KEY?.trim();
  if (!key) return null;
  const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);
  // Questions have been asked since 6 December 2026.
  const [first, last] = [[day(DAYS), "2026-12-06"].sort()[1], day(1)];
  const [prompts, report] = await Promise.all([
    peec<Prompts>(key, "/prompts"),
    peec<Domains>(key, "/reports/domains", {
      start_date: first,
      end_date: last,
      dimensions: ["prompt_id"],
      filters: [
        { field: "model_channel_id", operator: "in", values: [CHATGPT] },
        { field: "tag_id", operator: "in", values: [NON_BRANDED] },
        { field: "topic_id", operator: "in", values: TOPICS },
      ],
      having: [{ field: "domain", operator: "in", values: [DOMAIN] }],
    }),
  ]);
  const texts = new Map(prompts.data.map((p) => [p.id, p.messages[0]?.content.trim() ?? ""]));
  const found = report.data.flatMap((r) => {
    const question = r.prompt && texts.get(r.prompt.id);
    if (!r.prompt || !question || OTHER.test(question) || r.domain !== DOMAIN || r.total_chat_count < MIN_ANSWERS) return [];
    return [{ question_id: r.prompt.id, question, answers: r.total_chat_count, cited: r.cited_chat_count }];
  });
  if (!found.length) throw new Error("Peec returned no questions");
  found.sort((a, b) => b.cited / b.answers - a.cited / a.answers || b.answers - a.answers || a.question_id.localeCompare(b.question_id));
  const now = new Date().toISOString();
  const rows = found.slice(0, SHOWN).filter((r) => r.cited > 0);
  if (rows.length) {
    const { error } = await service
      .from("platform_ai_questions")
      .upsert(rows.map((r) => ({ ...r, compared: found.length, first_day: first, last_day: last, updated_at: now })));
    if (error) throw new Error(error.message);
  }
  const { error } = await service.from("platform_ai_questions").delete().lt("updated_at", now);
  if (error) throw new Error(error.message);
  return rows.length;
}
