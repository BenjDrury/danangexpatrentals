/**
 * Minimal OpenAI chat call that returns parsed JSON and reports what it cost. Server only.
 * Prices are estimates for budgeting (USD per 1M tokens, [input, output]); update if pricing changes.
 */

const PRICING: Record<string, [number, number]> = {
  "gpt-4.1-nano": [0.1, 0.4],
  "gpt-4o-mini": [0.15, 0.6],
  "gpt-4.1-mini": [0.4, 1.6],
  "gpt-5-mini": [0.25, 2],
  "gpt-4o": [2.5, 10],
};
const FALLBACK_PRICE: [number, number] = [2.5, 10];

export function openAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

const DEFAULT_MAX_TOKENS = 1200;

/** The most a call can cost. A character is never more than about one token. */
export function maxCostUsd(input: { model: string; system: string; user: string; maxTokens?: number }): number {
  const [pin, pout] = PRICING[input.model] ?? FALLBACK_PRICE;
  return ((input.system.length + input.user.length + 100) * pin + (input.maxTokens ?? DEFAULT_MAX_TOKENS) * pout) / 1e6;
}

export async function chatJson<T>(input: {
  model: string;
  system: string;
  user: string;
  maxTokens?: number;
  timeoutMs?: number;
  /** Called with the cost as soon as it is known, also when the answer turns out to be unusable. */
  onCost: (costUsd: number) => Promise<void>;
}): Promise<T> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) throw new Error("OPENAI_API_KEY is not set.");
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(input.timeoutMs ?? 45_000),
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: input.model,
      // gpt-5 family: no temperature; keep hidden reasoning (billed as output) minimal.
      ...(input.model.startsWith("gpt-5") ? { reasoning_effort: "minimal" } : { temperature: 0.1 }),
      max_completion_tokens: input.maxTokens ?? DEFAULT_MAX_TOKENS,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: input.system },
        { role: "user", content: input.user },
      ],
    }),
  });
  if (!res.ok) {
    // OpenAI does not charge for refused calls.
    await input.onCost(0);
    throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  const json = await res.json();
  const [pin, pout] = PRICING[input.model] ?? FALLBACK_PRICE;
  const usage = json.usage ?? {};
  // Without numbers from OpenAI the amount set aside stays.
  if (json.usage) await input.onCost(((usage.prompt_tokens ?? 0) * pin + (usage.completion_tokens ?? 0) * pout) / 1e6);
  return JSON.parse(json.choices?.[0]?.message?.content ?? "{}") as T;
}
