"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

/** What Messages looks like in use, until the first real chat arrives. Nothing in it can be clicked. */
export function ExampleInbox() {
  const { t } = useLocale();
  const home = t("leads.exampleListing");
  const rows = [
    { name: home, when: "10:24", text: t("chats.example.thanks"), unread: true },
    { name: t("chats.example.otherHome"), when: "09:10", text: `${t("chats.you")}: ${t("chats.example.otherText")}`, unread: false },
  ];
  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        {t("chats.empty")}{" "}
        <Link href="/leads" className="font-semibold text-ocean hover:underline">
          {t("chats.toInbox")}
        </Link>
      </p>
      <div className="rounded-lg border-2 border-dashed border-amber bg-amber/5 p-3 sm:p-4">
        <p className="mb-3 inline-flex rounded bg-amber px-2 py-1 text-xs font-bold text-charcoal">{t("leads.exampleBadge")}</p>
        <div className="grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <ul className="divide-y divide-line/70 overflow-hidden rounded-lg border border-line/80 bg-white">
            {rows.map((r, i) => (
              <li key={r.name} className={`px-4 py-3 ${i === 0 ? "bg-ocean/10" : ""}`}>
                <span className="flex items-baseline justify-between gap-2">
                  <span className={`truncate text-sm text-charcoal ${r.unread ? "font-bold" : "font-semibold"}`}>{r.name}</span>
                  <span className="shrink-0 text-xs text-muted">{r.when}</span>
                </span>
                <span className="mt-0.5 flex items-center justify-between gap-2">
                  <span className={`truncate text-sm ${r.unread ? "text-charcoal" : "text-muted"}`}>{r.text}</span>
                  {r.unread ? <span className="shrink-0 rounded-full bg-coral px-1.5 text-xs font-bold leading-5 text-white">1</span> : null}
                </span>
              </li>
            ))}
          </ul>
          <div className="overflow-hidden rounded-lg border border-line/80 bg-white">
            <div className="border-b border-line px-4 py-3">
              <p className="truncate font-display text-base font-semibold leading-tight text-charcoal">{home}</p>
              <p className="text-xs text-muted">{t("chats.renter")}</p>
            </div>
            <div className="flex flex-col gap-2 bg-foam/60 px-3 py-4 lg:px-4">
              <Bubble>
                <span className="block font-semibold">{t("chats.asked")}</span>
                <span className="mt-1.5 block rounded-xl border border-line px-3 py-2">
                  <span className="block text-sm font-semibold">{home}</span>
                  <span className="block text-xs text-muted">$600</span>
                </span>
                <span className="mt-1.5 block text-sm text-muted">
                  {t("leads.exampleMove")} · {t("leads.exampleStay")}
                </span>
              </Bubble>
              <Bubble mine>{t("chats.example.answer")}</Bubble>
              <Bubble>{t("chats.example.thanks")}</Bubble>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Bubble({ mine, children }: { mine?: boolean; children: ReactNode }) {
  return (
    <p className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-[15px] leading-snug sm:max-w-[75%] ${mine ? "self-end rounded-br-md bg-ocean text-white" : "self-start rounded-bl-md border border-line bg-white text-charcoal"}`}>
      {children}
    </p>
  );
}
