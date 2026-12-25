/** What a realtor said about one home a renter is considering. Safe for server and client. */

export const HOME_ANSWERS = [
  { value: "asked", label: "Asked, no answer" },
  { value: "free", label: "Free" },
  { value: "conditions", label: "Possible, with conditions" },
  { value: "no", label: "Not possible" },
] as const;
export type HomeAnswer = (typeof HOME_ANSWERS)[number]["value"];
export const HOME_NOTE_MAX = 300;

export const isHomeAnswer = (v: unknown): v is HomeAnswer => HOME_ANSWERS.some((a) => a.value === v);

export type HomeStatus = {
  /** "replied" only means they wrote back after we asked; it may not be about this home. */
  state: "not_asked" | "asked" | "replied" | "free" | "conditions" | "no";
  /** When we asked, when they replied, or when the outcome was set. */
  at: string | null;
  /** What they wrote after we asked, word for word: the first reply and, if there is a later one, the latest. */
  replies: { at: string; words: string }[];
};

export type RealtorMessage = { at: string; direction: string; body: string };

/** Titles like "Studio" turn up in any message, so only a long one counts as naming the home. */
const MIN_TITLE = 20;

function namesHome(body: string, home: { id: string; title: string; publicSlug: string | null }): boolean {
  const text = body.toLowerCase();
  const title = home.title.trim().toLowerCase();
  return (
    text.includes(home.id.slice(0, 8).toLowerCase()) ||
    (!!home.publicSlug && text.includes(home.publicSlug.toLowerCase())) ||
    (title.length >= MIN_TITLE && text.includes(title))
  );
}

/**
 * Where we stand with the realtor on one home. `messages` are the ones with that realtor, oldest first, since the
 * renter first wrote to us. An outcome set by hand wins; "asked" set by hand counts as asking at that moment, so a
 * later reply still shows.
 */
export function homeStatus(
  home: { id: string; title: string; publicSlug: string | null },
  messages: RealtorMessage[],
  manual: { answer: HomeAnswer; at: string } | null,
): HomeStatus {
  const time = (iso: string) => Date.parse(iso);
  const asks = messages.filter((m) => m.direction === "outbound" && namesHome(m.body, home)).map((m) => m.at);
  if (manual?.answer === "asked") asks.push(manual.at);
  asks.sort((a, b) => time(a) - time(b));

  const lastAsk = asks[asks.length - 1];
  if (!lastAsk) return { state: manual?.answer ?? "not_asked", at: manual?.at ?? null, replies: [] };

  const inbound = (since: string) => messages.filter((m) => m.direction === "inbound" && time(m.at) >= time(since) && m.body.trim());
  const answered = inbound(lastAsk);
  // Asked again without a reply since: what they wrote the time before still helps.
  const runs = replyRuns(answered.length ? answered : inbound(asks[0]));
  const replies = runs.length > 1 ? [runs[0], runs[runs.length - 1]] : runs;

  if (manual && manual.answer !== "asked") return { state: manual.answer, at: manual.at, replies };
  return answered.length
    ? { state: "replied", at: answered[answered.length - 1].at, replies }
    : { state: "asked", at: lastAsk, replies };
}

/** Joins messages sent within an hour of each other: "Hello" and then the answer. */
function replyRuns(messages: RealtorMessage[]): { at: string; words: string }[] {
  const runs: { at: string; words: string }[] = [];
  for (const m of messages) {
    const run = runs[runs.length - 1];
    if (run && Date.parse(m.at) - Date.parse(run.at) <= 3_600_000) {
      run.words += `\n${m.body.trim()}`;
      run.at = m.at;
    } else runs.push({ at: m.at, words: m.body.trim() });
  }
  return runs;
}
