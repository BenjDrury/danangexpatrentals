"use client";

import { useState } from "react";
import { googleCalendarUrl, nextViewing, viewingPassed, viewingWhen, type ChatMessage, type ChatViewing } from "types";
import { answerMyViewing, type ViewingError } from "@/app/actions/chat";
import { useLang, usePick } from "@/components/useLang";
import { capture } from "@/lib/analytics";

const ERRORS: Record<ViewingError, [en: string, vi: string]> = {
  late: ["This time has passed. Pick another one.", "Giờ này đã qua. Hãy chọn giờ khác."],
  done: ["This viewing has changed. Reload the page.", "Lịch xem nhà này đã thay đổi. Hãy tải lại trang."],
  busy: ["You have sent many messages. Wait a few minutes.", "Bạn đã gửi nhiều tin nhắn. Hãy đợi vài phút."],
  gone: ["Reload the page and sign in again.", "Hãy tải lại trang và đăng nhập lại."],
  failed: ["That did not work. Try again.", "Chưa thực hiện được. Hãy thử lại."],
};

export const viewingAnchor = (id: string) => `viewing-${id}`;

/** What a message about a viewing says. The first one is a card where the renter answers. */
export function ViewingCard({ message: m, onDone, onDecline }: { message: ChatMessage & { viewing: ChatViewing }; onDone: () => Promise<void>; onDecline: () => void }) {
  const t = usePick();
  const vi = useLang() === "vi";
  const v = m.viewing;
  const open = v.times.filter((x) => !viewingPassed(x));
  const [picked, setPicked] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ViewingError | null>(null);
  const choice = picked ?? (open.length === 1 ? open[0] : null);

  async function answer(event: "confirm" | "decline" | "cancel", time: string | null) {
    setBusy(true);
    setError(null);
    const result = await answerMyViewing(v.id, event, time).catch(() => ({ error: "failed" as const }));
    capture("renter_viewing_answered", { event, ok: !result.error });
    if (result.error) setError(result.error);
    await onDone();
    setBusy(false);
    setAsking(false);
    if (event === "decline" && !result.error) onDecline();
  }

  if (v.event !== "offer") {
    const when = v.chosen ? viewingWhen(v.chosen, vi) : "";
    return (
      <>
        <p className="font-semibold">
          {v.event === "confirm" ? `${t("Viewing confirmed", "Đã xác nhận lịch xem nhà")} ✓` : v.event === "decline" ? t("None of these times work for me.", "Tôi không đến được vào các giờ này.") : t("Viewing cancelled", "Đã hủy lịch xem nhà")}
        </p>
        {v.event !== "decline" && when ? <p>{when}</p> : null}
      </>
    );
  }

  return (
    <div id={viewingAnchor(v.id)} className="min-w-[15rem] scroll-mt-4 space-y-2 py-0.5">
      <p className="flex items-center gap-2 font-semibold">
        <CalendarIcon />
        {v.status === "confirmed" ? t("Viewing confirmed", "Đã xác nhận lịch xem nhà") : v.status === "cancelled" ? t("Viewing cancelled", "Đã hủy lịch xem nhà") : v.status === "offered" && open.length ? t("Viewing: pick a time", "Xem nhà: chọn giờ") : t("Viewing", "Xem nhà")}
      </p>
      {v.status === "offered" && open.length ? (
        <>
          <div role="radiogroup" aria-label={t("Pick a time", "Chọn giờ")} className="space-y-1.5">
            {open.map((x) => (
              <button
                key={x}
                type="button"
                role="radio"
                aria-checked={choice === x}
                disabled={busy}
                onClick={() => setPicked(x)}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left font-medium transition ${choice === x ? "border-ocean bg-ocean/10 text-ocean-deep" : "border-line hover:border-ocean/50"}`}
              >
                {viewingWhen(x, vi)}
                <span aria-hidden className={`size-4 shrink-0 rounded-full border-2 ${choice === x ? "border-ocean bg-ocean shadow-[inset_0_0_0_2px_white]" : "border-line"}`} />
              </button>
            ))}
          </div>
          <p className="text-xs text-muted">{t("Da Nang time", "Giờ Đà Nẵng")}</p>
        </>
      ) : v.status === "confirmed" && v.chosen ? (
        <p>
          {viewingWhen(v.chosen, vi)} <span className="text-xs text-muted">{t("Da Nang time", "Giờ Đà Nẵng")}</span>
        </p>
      ) : (
        <p className="text-muted">
          {v.status === "offered" ? t("These times have passed.", "Các giờ này đã qua.") : v.status === "declined" ? t("You said these times do not work.", "Bạn đã báo không đến được vào các giờ này.") : v.chosen ? viewingWhen(v.chosen, vi) : v.times.map((x) => viewingWhen(x, vi)).join(" · ")}
        </p>
      )}
      {v.status === "cancelled" && v.chosen && !viewingPassed(v.chosen) ? (
        <p className="text-sm">{t("Added it to your calendar? Remove it there too.", "Bạn đã thêm vào lịch? Hãy xóa cả ở đó.")}</p>
      ) : null}
      {v.place && v.status !== "cancelled" ? (
        <p className="text-sm">
          <span className="text-muted">{t("Meet at", "Gặp tại")}:</span> {v.place}
        </p>
      ) : null}
      {v.status === "offered" && open.length ? (
        <div className="flex flex-wrap gap-2 pt-0.5">
          <button type="button" disabled={busy || !choice} onClick={() => void answer("confirm", choice)} className="min-h-10 rounded-full bg-ocean px-4 text-sm font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-50">
            {busy ? t("One moment…", "Vui lòng đợi…") : t("Confirm viewing", "Xác nhận xem nhà")}
          </button>
          <button type="button" disabled={busy} onClick={() => void answer("decline", null)} className="min-h-10 rounded-full border border-line px-4 text-sm font-semibold transition hover:bg-sand disabled:opacity-50">
            {t("None work", "Không giờ nào phù hợp")}
          </button>
        </div>
      ) : null}
      {v.status === "confirmed" && v.chosen && !viewingPassed(v.chosen) ? (
        <>
          <CalendarLinks viewing={v} title={m.home?.title} start={v.chosen} />
          {asking ? (
            <p className="flex flex-wrap items-center gap-x-3 text-sm">
              {t("Cancel this viewing?", "Hủy lịch xem nhà này?")}
              <button type="button" disabled={busy} onClick={() => void answer("cancel", null)} className="min-h-10 font-semibold text-red-800 underline underline-offset-2 disabled:opacity-50">
                {t("Yes, cancel", "Đúng, hủy")}
              </button>
              <button type="button" disabled={busy} onClick={() => setAsking(false)} className="min-h-10 font-semibold text-ocean">
                {t("Keep it", "Giữ lịch")}
              </button>
            </p>
          ) : (
            <button type="button" onClick={() => setAsking(true)} className="min-h-8 text-sm text-muted underline underline-offset-2">
              {t("Cancel viewing", "Hủy lịch xem nhà")}
            </button>
          )}
        </>
      ) : null}
      {error ? <p role="alert" className="text-sm font-medium text-red-800">{t(...ERRORS[error])}</p> : null}
    </div>
  );
}

function CalendarLinks({ viewing: v, title, start }: { viewing: ChatViewing; title?: string; start: string }) {
  const t = usePick();
  const google = googleCalendarUrl({ id: v.id, title: `${t("Viewing", "Xem nhà")}: ${title ?? t("home in Da Nang", "nhà ở Đà Nẵng")}`, start, place: v.place, details: "https://danangexpatrentals.com/messages" });
  const link = "inline-flex min-h-10 items-center rounded-full border border-ocean/40 px-3.5 text-sm font-semibold text-ocean transition hover:bg-ocean/5";
  return (
    <div>
      <p className="mb-1.5 text-xs text-muted">{t("Add to calendar", "Thêm vào lịch")}</p>
      <div className="flex flex-wrap gap-2">
        <a href={google} target="_blank" rel="noopener noreferrer" onClick={() => capture("renter_viewing_calendar", { kind: "google" })} className={link}>
          Google
        </a>
        <a href={`/api/viewings/${v.id}`} onClick={() => capture("renter_viewing_calendar", { kind: "file" })} className={link}>
          Apple / Outlook
        </a>
      </div>
    </div>
  );
}

/** The next confirmed viewing, always in sight at the top of the chat. Pressing it shows the card. */
export function ViewingBar({ messages }: { messages: ChatMessage[] }) {
  const t = usePick();
  const vi = useLang() === "vi";
  const next = nextViewing(messages);
  if (!next) return null;
  return (
    <button
      type="button"
      onClick={() => document.getElementById(viewingAnchor(next.viewing.id))?.scrollIntoView({ block: "center" })}
      className="flex w-full items-center gap-2.5 border-b border-line bg-ocean/10 px-4 py-2.5 text-left text-sm text-ocean-deep transition hover:bg-ocean/15"
    >
      <CalendarIcon />
      <span className="min-w-0 flex-1 truncate">
        <span className="font-semibold">
          {t("Viewing", "Xem nhà")} {viewingWhen(next.viewing.chosen, vi)}
        </span>
        {next.offer.home ? ` · ${next.offer.home.title}` : ""}
      </span>
    </button>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 6.5h16V20H4zM4 10.5h16M8 4v4M16 4v4" />
    </svg>
  );
}
