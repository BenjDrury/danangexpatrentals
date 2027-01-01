"use client";

import type { ReactNode } from "react";
import { CalendarIcon } from "@/app/(studio)/chats/Viewing";
import { LeadStatusTag } from "@/components/LeadStatusSelect";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { LEAD_STATUSES } from "@/lib/lead-status";

export type InboxScene = "chats" | "reply" | "suggest" | "confirmed" | "status" | "more";

const MARK = "ring-2 ring-coral/60";

function Bubble({ mine, children }: { mine?: boolean; children: ReactNode }) {
  return (
    <div className={`w-fit max-w-[88%] rounded-2xl px-3 py-2 text-xs leading-snug ${mine ? "ml-auto rounded-br-md bg-ocean text-white" : "rounded-bl-md border border-line bg-white text-charcoal"}`}>
      {children}
    </div>
  );
}

/** One moment in Messages, drawn small. Keep in step with app/(studio)/chats. */
export function InboxPreview({ scene }: { scene: InboxScene }) {
  return (
    <div className="flex h-52 flex-col justify-center gap-2 overflow-hidden rounded-xl bg-foam p-3" aria-hidden>
      <Scene scene={scene} />
    </div>
  );
}

function Scene({ scene }: { scene: InboxScene }) {
  const { t } = useLocale();
  const home = t("leads.exampleListing");

  if (scene === "chats") {
    return (
      <div className="divide-y divide-line/70 overflow-hidden rounded-xl border border-line bg-white">
        {[
          { name: home, text: t("chats.askedShort"), unread: true },
          { name: t("chats.example.otherHome"), text: `${t("chats.you")}: ${t("chats.example.otherText")}`, unread: false },
        ].map((r) => (
          <div key={r.name} className="px-3 py-2.5">
            <p className={`truncate text-sm text-charcoal ${r.unread ? "font-bold" : "font-semibold"}`}>{r.name}</p>
            <div className="mt-0.5 flex items-center justify-between gap-2">
              <span className={`truncate text-xs ${r.unread ? "text-charcoal" : "text-muted"}`}>{r.text}</span>
              {r.unread ? <span className="shrink-0 rounded-full bg-coral px-1.5 text-xs font-bold leading-5 text-white">1</span> : null}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (scene === "reply") {
    return (
      <>
        <Bubble>{t("inboxTour.demo.question")}</Bubble>
        <p className="-mt-1 px-1">
          <span className={`rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-ocean ${MARK}`}>{t("chats.translate")}</span>
        </p>
        <Bubble mine>{t("inboxTour.demo.answer")}</Bubble>
      </>
    );
  }

  if (scene === "suggest") {
    return (
      <>
        <div className="rounded-xl border border-line bg-white p-3">
          <p className="text-xs font-semibold text-charcoal">{t("viewing.suggest")}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[t("inboxTour.demo.time1"), t("inboxTour.demo.time2")].map((x) => (
              <span key={x} className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-charcoal">{x}</span>
            ))}
          </div>
          <p className="mt-2 text-xs font-semibold text-ocean">+ {t("viewing.addTime")}</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-white p-2">
          <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-ocean ${MARK}`}>
            <CalendarIcon />
          </span>
          <span className="flex-1 truncate rounded-full border border-line bg-foam px-3 py-2 text-xs text-muted">{t("chats.placeholder")}</span>
        </div>
      </>
    );
  }

  if (scene === "confirmed") {
    return (
      <>
        <p className="flex items-center gap-2 rounded-lg bg-ocean/10 px-3 py-2 text-xs font-semibold text-ocean-deep">
          <CalendarIcon />
          <span className="truncate">{t("viewing.word")} {t("inboxTour.demo.time1")}</span>
        </p>
        <Bubble mine>
          <p className="font-semibold">{t("viewing.confirmed")}</p>
          <p>{t("inboxTour.demo.time1")}</p>
          <p className="mt-2 opacity-85">{t("viewing.addToCalendar")}</p>
          <div className="mt-1 flex gap-1.5">
            {["Google", "Apple / Outlook"].map((x) => (
              <span key={x} className="rounded-full bg-white px-2.5 py-1 font-semibold text-ocean-deep">{x}</span>
            ))}
          </div>
        </Bubble>
      </>
    );
  }

  if (scene === "status") {
    return (
      <div className="rounded-xl border border-line bg-white p-3">
        <p className="truncate font-display text-sm font-semibold text-charcoal">{home}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {LEAD_STATUSES.map((s) => (
            <span key={s} className={`rounded-full ${s === "viewing" ? MARK : ""}`}>
              <LeadStatusTag status={s} />
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-white p-3">
      <div className="flex gap-1 border-b border-line text-xs font-semibold">
        <span className="px-2 py-2 text-muted">{t("chats.tabChats")}</span>
        <span className="-mb-px border-b-2 border-ocean px-2 py-2 text-ocean">{t("chats.tabRequests")}</span>
      </div>
      <p className="mt-3 text-sm font-semibold text-charcoal">{t("inboxTour.demo.request")}</p>
      <p className="mt-0.5 text-xs text-muted">{t("leads.exampleMove")} · {t("leads.exampleStay")}</p>
    </div>
  );
}
