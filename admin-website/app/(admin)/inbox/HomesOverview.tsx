"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { HOME_ANSWERS, HOME_NOTE_MAX, type HomeAnswer, type HomeStatus } from "@/lib/home-answers";
import { setHomeAnswer } from "./actions";

const KEY = "inbox:homes";

export type HomeRow = {
  apartmentId: string;
  title: string;
  url: string;
  priceDisplay: string | null;
  companyName: string | null;
  listingStatus: string | null;
  /** The chat with this home's realtor, when there is one. */
  chatHref: string | null;
  /** Opens the realtor's chat with a ready message about this renter. */
  askHref: string | null;
  status: HomeStatus;
  answer: HomeAnswer | null;
  note: string | null;
};

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Ho_Chi_Minh" });

const LOOK: Record<HomeStatus["state"], { className: string; label: (at: string | null) => string }> = {
  not_asked: { className: "bg-coral-soft text-coral-deep", label: () => "Not asked yet" },
  asked: { className: "bg-amber-100 text-amber-800", label: (at) => `Asked${at ? ` ${day(at)}` : ""}, no reply` },
  replied: { className: "bg-ocean/10 text-ocean", label: (at) => `Replied${at ? ` ${day(at)}` : ""}` },
  free: { className: "bg-emerald-100 text-emerald-800", label: () => "Free" },
  conditions: { className: "bg-violet-100 text-violet-800", label: () => "Possible, with conditions" },
  no: { className: "bg-line/70 text-muted", label: () => "Not possible" },
};

const SUMMARY: [HomeStatus["state"], string][] = [
  ["free", "free"],
  ["conditions", "possible"],
  ["replied", "replied"],
  ["asked", "no reply"],
  ["not_asked", "not asked"],
  ["no", "not possible"],
];

/** Every home a renter is considering, and where we stand with its realtor. Sits above the chat. */
export function HomesOverview({ customerId, homes }: { customerId: string; homes: HomeRow[] }) {
  // Open until folded away; the choice is remembered.
  const [open, setOpen] = useState(true);
  useEffect(() => {
    setOpen(localStorage.getItem(KEY) !== "0");
  }, []);
  const toggle = () => {
    localStorage.setItem(KEY, open ? "0" : "1");
    setOpen(!open);
  };
  const summary = SUMMARY.flatMap(([state, word]) => {
    const n = homes.filter((h) => h.status.state === state).length;
    return n ? [`${n} ${word}`] : [];
  }).join(" · ");

  return (
    <section className="shrink-0 border-b border-line/70 bg-white/80">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-sand/40 sm:px-4"
      >
        <span aria-hidden className={`text-muted transition ${open ? "rotate-90" : ""}`}>›</span>
        <span className="shrink-0 font-semibold text-charcoal">Homes ({homes.length})</span>
        <span className="min-w-0 truncate text-muted">{summary}</span>
      </button>
      {open ? (
        <ul className="max-h-[34dvh] divide-y divide-line/60 overflow-y-auto border-t border-line/60">
          {homes.map((h) => (
            <Home key={h.apartmentId} customerId={customerId} home={h} />
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function Home({ customerId, home }: { customerId: string; home: HomeRow }) {
  const [editing, setEditing] = useState(false);
  const { state, at, replies } = home.status;
  const look = LOOK[state];
  const byHand = home.answer !== null && home.answer !== "asked";
  return (
    <li className="px-3 py-2 text-xs sm:px-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
          <a href={home.url} target="_blank" rel="noopener noreferrer" title={home.title} className="block truncate font-medium text-charcoal hover:text-ocean">
            {home.title}
          </a>
          <p className="truncate text-[11px] text-muted">
            {[home.priceDisplay, home.companyName ?? "No realtor", home.listingStatus && home.listingStatus !== "available" ? home.listingStatus.replace("_", " ") : null]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <span
          title={byHand && at ? `Set on ${day(at)}` : undefined}
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold leading-4 ${look.className}`}
        >
          {look.label(at)}
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-3 text-[11px] font-medium text-ocean sm:ml-0">
          {home.chatHref ? (
            <Link href={home.chatHref} className="py-1 hover:underline">
              Realtor chat
            </Link>
          ) : null}
          {state === "not_asked" && home.askHref ? (
            <Link href={home.askHref} className="py-1 hover:underline">
              Ask
            </Link>
          ) : null}
          <button type="button" onClick={() => setEditing(!editing)} aria-expanded={editing} className="py-1 hover:underline">
            {home.answer ? "Edit answer" : "Set answer"}
          </button>
        </span>
      </div>
      {home.note ? <p className="mt-1 whitespace-pre-wrap text-charcoal">{home.note}</p> : null}
      {replies.map((r) => (
        <p key={r.at} className="mt-1 line-clamp-2 text-muted" title={r.words}>
          <span className="font-medium">{day(r.at)}:</span> “{r.words.replace(/\s*\n\s*/g, " / ")}”
        </p>
      ))}
      {editing ? <AnswerForm customerId={customerId} home={home} onDone={() => setEditing(false)} /> : null}
    </li>
  );
}

function AnswerForm({ customerId, home, onDone }: { customerId: string; home: HomeRow; onDone: () => void }) {
  const [answer, setAnswer] = useState<HomeAnswer | "">(home.answer ?? "");
  const [note, setNote] = useState(home.note ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const save = (value: HomeAnswer | null) =>
    start(async () => {
      setError(null);
      const r = await setHomeAnswer(customerId, home.apartmentId, value, note);
      if (r.error) setError(r.error);
      else onDone();
    });
  return (
    <form
      className="mt-2 flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (answer) save(answer);
      }}
    >
      <select
        aria-label="What the realtor said"
        className="field-input !mt-0 !w-full !py-1.5 text-xs sm:!w-auto"
        value={answer}
        onChange={(e) => setAnswer(e.target.value as HomeAnswer | "")}
      >
        <option value="" disabled>
          What did they say?
        </option>
        {HOME_ANSWERS.map((a) => (
          <option key={a.value} value={a.value}>
            {a.label}
          </option>
        ))}
      </select>
      <input
        aria-label="Note"
        className="field-input !mt-0 !w-auto min-w-0 flex-1 basis-40 !py-1.5 text-xs"
        placeholder="Note, e.g. minimum 3 months"
        maxLength={HOME_NOTE_MAX}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <button type="submit" disabled={pending || !answer} className="btn-primary !px-3 !py-1.5 !text-xs">
        {pending ? "Saving…" : "Save"}
      </button>
      {home.answer ? (
        <button type="button" disabled={pending} onClick={() => save(null)} className="btn-secondary !px-3 !py-1.5 !text-xs">
          Clear
        </button>
      ) : null}
      {error ? <p className="basis-full text-red-600">{error}</p> : null}
    </form>
  );
}
