#!/usr/bin/env node
/**
 * Updates "ChatGPT points home seekers to us" in Partner Studio (supabase/95-platform-ai-questions.sql). Run by hand
 * now and then; no Peec key is stored anywhere. Ask Claude to refresh it: it reads Peec through its own connection.
 *
 * The file: {"from": "2026-12-06", "to": "2026-12-29", "questions": [{"id": "pr_…", "question": "…", "answers": 24, "cited": 15}]}
 * From Peec, ChatGPT only (channel openai-0), tag "non-branded" (tg_2265c14d-ec9a-41db-80de-e355b9e595ab), topics listings,
 * rental services and safe renting (to_c1b3cd28…, to_66f0e842…, to_00da7271…), also the questions that never cite us:
 * cited = cited_chat_count of our domain, answers = all chats of that question.
 *
 * Usage: node scripts/run/save-ai-questions.mjs <file.json> [--dry]
 */
import { createRequire } from "module";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

/** Questions about something else than finding a home. */
const OTHER = /scam|fraud|fake|red flag|verif|legal|legit|lease|contract|deposit|landlord|electricity|neighbou?rhood/i;
/** Fewer answers than this say little. */
const MIN_ANSWERS = 10;
const SHOWN = 6;

const file = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!file) {
  console.error("Usage: node scripts/run/save-ai-questions.mjs <file.json> [--dry]");
  process.exit(1);
}
const { from, to, questions } = JSON.parse(readFileSync(file, "utf8"));
const DAY = /^\d{4}-\d{2}-\d{2}$/;
if (!DAY.test(from) || !DAY.test(to) || !Array.isArray(questions)) throw new Error("The file needs from, to and questions.");

const found = questions
  .filter((q) => q.id && q.question?.trim() && !OTHER.test(q.question) && q.answers >= MIN_ANSWERS)
  .sort((a, b) => b.cited / b.answers - a.cited / a.answers || b.answers - a.answers || a.id.localeCompare(b.id));
const now = new Date().toISOString();
const rows = found.slice(0, SHOWN).filter((q) => q.cited > 0).map((q) => ({
  question_id: q.id, question: q.question.trim(), answers: q.answers, cited: q.cited, compared: found.length, first_day: from, last_day: to, updated_at: now,
}));
if (!rows.length) throw new Error("No question in the file cites us.");
console.log(`${from} to ${to}, best ${rows.length} of ${found.length}:`);
for (const r of rows) console.log(`${String(Math.round((r.cited / r.answers) * 100)).padStart(3)}%  ${r.question}`);
if (process.argv.includes("--dry")) process.exit(0);

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(join(root, "partner-website/package.json"));
const { config } = require("dotenv");
for (const f of [".secret.local", ".env.local", ".env"]) config({ path: join(root, "partner-website", f), quiet: true });
const service = require("@supabase/supabase-js").createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const must = ({ error }) => { if (error) throw new Error(error.message); };
must(await service.from("platform_ai_questions").upsert(rows));
must(await service.from("platform_ai_questions").delete().lt("updated_at", now));
console.log("Saved. A question without a Vietnamese text shows in English: add it to QUESTIONS in PerformanceView.tsx.");
