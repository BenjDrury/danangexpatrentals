"use client";

import { useState, type FormEvent } from "react";
import { googleCalendarUrl, nextViewing, VIEWING_MAX_TIMES, viewingPassed, viewingTime, viewingWhen, type ChatMessage, type ChatViewing } from "types";
import type { ChatErrorCode } from "@/lib/data/chats";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { cancelViewing, suggestViewing } from "./actions";

const anchor = (id: string) => `viewing-${id}`;

/** What a message about a viewing says. The first one is a card that shows where it stands. */
export function ViewingCard({ message: m, readOnly, onDone }: { message: ChatMessage & { viewing: ChatViewing }; readOnly: boolean; onDone: () => Promise<void> }) {
  const { t, locale } = useLocale();
  const vi = locale === "vi";
  const v = m.viewing;
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ChatErrorCode | null>(null);

  async function cancel() {
    setBusy(true);
    setError(null);
    const result = await cancelViewing(v.id).catch(() => ({ error: "failed" as const }));
    if (result.error) setError(result.error);
    await onDone();
    setBusy(false);
    setAsking(false);
  }

  if (v.event !== "offer") {
    return (
      <>
        <p className="font-semibold">{t(v.event === "confirm" ? "viewing.confirmed" : v.event === "decline" ? "viewing.noneWork" : "viewing.cancelled")}</p>
        {v.event !== "decline" && v.chosen ? <p>{viewingWhen(v.chosen, vi)}</p> : null}
      </>
    );
  }

  const live = (v.status === "confirmed" && v.chosen && !viewingPassed(v.chosen)) || (v.status === "offered" && v.times.some((x) => !viewingPassed(x)));
  return (
    <div id={anchor(v.id)} className="min-w-[14rem] scroll-mt-4 space-y-1.5 py-0.5">
      <p className="flex items-center gap-2 font-semibold">
        <CalendarIcon />
        {t(v.status === "confirmed" ? "viewing.confirmed" : v.status === "cancelled" ? "viewing.cancelled" : v.status === "declined" ? "viewing.declined" : live ? "viewing.waiting" : "viewing.passed")}
      </p>
      <ul>
        {(v.chosen ? [v.chosen] : v.times).map((x) => (
          <li key={x} className={v.status === "declined" || v.status === "cancelled" || (v.status === "offered" && viewingPassed(x)) ? "line-through opacity-70" : ""}>
            {viewingWhen(x, vi)}
          </li>
        ))}
      </ul>
      {v.status === "cancelled" && v.chosen && !viewingPassed(v.chosen) ? <p className="text-sm">{t("viewing.removeToo")}</p> : null}
      {v.place && v.status !== "cancelled" ? (
        <p className="text-sm">
          {t("viewing.meetAt")}: {v.place}
        </p>
      ) : null}
      {v.status === "confirmed" && v.chosen && live ? <CalendarLinks viewing={v} title={m.home?.title} start={v.chosen} /> : null}
      {live && !readOnly ? (
        asking ? (
          <p className="flex flex-wrap items-center gap-x-3 text-sm">
            {t("viewing.cancelSure")}
            <button type="button" disabled={busy} onClick={cancel} className="min-h-10 font-semibold underline underline-offset-2 disabled:opacity-50">
              {t("viewing.cancelYes")}
            </button>
            <button type="button" disabled={busy} onClick={() => setAsking(false)} className="min-h-10 font-semibold">
              {t("viewing.keep")}
            </button>
          </p>
        ) : (
          <button type="button" onClick={() => setAsking(true)} className="min-h-8 text-sm underline underline-offset-2 opacity-85">
            {t(v.status === "confirmed" ? "viewing.cancel" : "viewing.takeBack")}
          </button>
        )
      ) : null}
      {error ? <p role="alert" className="rounded-lg bg-coral-soft px-2 py-1 text-sm text-coral-deep">{t(`chats.error.${error}`, { found: "" })}</p> : null}
    </div>
  );
}

function CalendarLinks({ viewing: v, title, start }: { viewing: ChatViewing; title?: string; start: string }) {
  const { t, locale } = useLocale();
  const google = googleCalendarUrl({ id: v.id, title: `${t("viewing.word")}: ${title ?? ""}`, start, place: v.place, details: "https://partner.danangexpatrentals.com/chats" });
  const link = "inline-flex min-h-10 items-center rounded-full bg-white px-3.5 text-sm font-semibold text-ocean-deep transition hover:bg-sand";
  return (
    <div className="pt-1">
      <p className="mb-1.5 text-xs opacity-85">{t("viewing.addToCalendar")}</p>
      <div className="flex flex-wrap gap-2">
        <a href={google} target="_blank" rel="noopener noreferrer" className={link}>
          Google
        </a>
        <a href={`/api/viewings/${v.id}?lang=${locale}`} className={link}>
          Apple / Outlook
        </a>
      </div>
    </div>
  );
}

/** The next confirmed viewing, always in sight at the top of the chat. Pressing it shows the card. */
export function ViewingBar({ messages }: { messages: ChatMessage[] }) {
  const { t, locale } = useLocale();
  const next = nextViewing(messages);
  if (!next) return null;
  return (
    <button
      type="button"
      onClick={() => document.getElementById(anchor(next.viewing.id))?.scrollIntoView({ block: "center" })}
      className="flex w-full items-center gap-2.5 border-b border-line/70 bg-ocean/10 px-4 py-2.5 text-left text-sm text-ocean-deep transition hover:bg-ocean/15"
    >
      <CalendarIcon />
      <span className="min-w-0 flex-1 truncate">
        <span className="font-semibold">
          {t("viewing.word")} {viewingWhen(next.viewing.chosen, locale === "vi")}
        </span>
        {next.offer.home ? ` · ${next.offer.home.title}` : ""}
      </span>
    </button>
  );
}

/** Where the realtor suggests up to 3 times for a viewing. */
export function ViewingForm({ chatId, homes, homeId, onClose, onSent }: {
  chatId: string;
  homes: { id: string; title: string }[];
  /** The home the renter asked about last, if it is still live. */
  homeId: string;
  onClose: () => void;
  onSent: () => Promise<void>;
}) {
  const { t } = useLocale();
  const [home, setHome] = useState(homeId);
  const [times, setTimes] = useState([""]);
  const [place, setPlace] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<{ code: ChatErrorCode; found?: string } | null>(null);
  const filled = times.filter(Boolean);
  // The fields mean Da Nang time, wherever the realtor's phone is.
  const min = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 16);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (filled.some((x) => viewingPassed(viewingTime(x) ?? ""))) return setProblem({ code: "times" });
    setBusy(true);
    setProblem(null);
    const result = await suggestViewing({ chatId, homeId: home, times: filled, place }).catch(() => ({ error: "failed" as const, found: undefined }));
    if (result.error) {
      setProblem({ code: result.error, found: result.found });
      setBusy(false);
    } else await onSent();
  }

  const field = "min-h-11 w-full min-w-0 rounded-xl border border-line bg-white px-3 text-base text-charcoal focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15 lg:text-sm";
  return (
    <form onSubmit={submit} className="max-h-[70dvh] space-y-3 overflow-y-auto border-t border-line/70 bg-foam px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:px-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-charcoal">{t("viewing.suggest")}</h3>
        <button type="button" onClick={onClose} className="min-h-10 px-2 text-sm font-semibold text-muted">
          {t("viewing.close")}
        </button>
      </div>
      <label className="block text-xs font-medium text-muted">
        {t("viewing.home")}
        <select required value={home} onChange={(e) => setHome(e.target.value)} className={`${field} mt-1`}>
          <option value="">{t("viewing.pickHome")}</option>
          {homes.map((h) => (
            <option key={h.id} value={h.id}>
              {h.title}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="space-y-2">
        <legend className="mb-1 text-xs font-medium text-muted">{t("viewing.times")}</legend>
        {times.map((x, i) => (
          <div key={i} className="flex gap-2">
            <input
              type="datetime-local"
              required={i === 0}
              min={min}
              value={x}
              aria-label={t("viewing.time", { n: i + 1 })}
              onChange={(e) => {
                setTimes(times.map((y, j) => (j === i ? e.target.value : y)));
                setProblem(null);
              }}
              className={field}
            />
            {i ? (
              <button type="button" onClick={() => setTimes(times.filter((_, j) => j !== i))} aria-label={t("viewing.removeTime")} className="size-11 shrink-0 rounded-full text-lg text-muted transition hover:bg-sand">
                ×
              </button>
            ) : null}
          </div>
        ))}
        {times.length < VIEWING_MAX_TIMES ? (
          <button type="button" onClick={() => setTimes([...times, ""])} className="min-h-10 text-sm font-semibold text-ocean">
            + {t("viewing.addTime")}
          </button>
        ) : null}
      </fieldset>
      <label className="block text-xs font-medium text-muted">
        {t("viewing.place")}
        <input value={place} onChange={(e) => setPlace(e.target.value)} maxLength={200} placeholder={t("viewing.placeHint")} className={`${field} mt-1`} />
      </label>
      {problem ? (
        <p role="alert" className="rounded-xl bg-coral-soft px-3 py-2 text-sm text-coral-deep">
          {t(`chats.error.${problem.code}`, { found: problem.found ?? "" })}
        </p>
      ) : null}
      <button type="submit" disabled={busy || !home || !filled.length} className="min-h-11 w-full rounded-full bg-ocean px-5 text-sm font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-50">
        {t(busy ? "chats.sending" : "viewing.send")}
      </button>
    </form>
  );
}

export function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 6.5h16V20H4zM4 10.5h16M8 4v4M16 4v4" />
    </svg>
  );
}
