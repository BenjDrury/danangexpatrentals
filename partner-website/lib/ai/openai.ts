/**
 * Minimal OpenAI chat call that returns parsed JSON and what it cost. Server only.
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

export async function chatJson<T>(input: {
  model: string;
  system: string;
  user: string;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<{ data: T; costUsd: number }> {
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
      max_completion_tokens: input.maxTokens ?? 1200,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: input.system },
        { role: "user", content: input.user },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  const [pin, pout] = PRICING[input.model] ?? FALLBACK_PRICE;
  const usage = json.usage ?? {};
  const costUsd = ((usage.prompt_tokens ?? 0) * pin + (usage.completion_tokens ?? 0) * pout) / 1e6;
  return { data: JSON.parse(json.choices?.[0]?.message?.content ?? "{}") as T, costUsd };
}
