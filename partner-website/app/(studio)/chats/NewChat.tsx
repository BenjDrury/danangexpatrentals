"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatUsd } from "types";
import { LeadDetails } from "@/app/(studio)/leads/LeadDetails";
import { LeadFitBadge } from "@/app/(studio)/leads/LeadFitBadge";
import { Button } from "@/components/ui";
import type { AreaRequest } from "@/lib/area-requests";
import type { ChatErrorCode } from "@/lib/data/chats";
import { firstMessage } from "@/lib/first-message";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { MAX_FIRST_HOMES } from "@/lib/request-match";
import { writeAboutHomes } from "./actions";

export type ChatDraft = Pick<AreaRequest, "personId" | "areas" | "asked" | "wanted" | "budget" | "moveDate" | "stay" | "closeHomes">;

/** A chat that has not started. The only first message is about homes close to the request; the server checks them again. */
export function NewChat({ draft, readOnly }: { draft: ChatDraft; readOnly: boolean }) {
  const { t } = useLocale();
  const router = useRouter();
  const homes = draft.closeHomes;
  const [picked, setPicked] = useState<string[]>(homes.length === 1 ? [homes[0].id] : []);
  const [error, setError] = useState<ChatErrorCode | "match" | null>(null);
  const [pending, start] = useTransition();
  // In the order they were picked: the first one gets the card in the chat.
  const chosen = picked.flatMap((id) => homes.find((h) => h.id === id) ?? []);
  const beds = (n: number) => (n === 0 ? t("leads.studio") : n === 1 ? t("leads.bedroom") : t("leads.bedrooms", { count: n }));

  function send() {
    setError(null);
    start(async () => {
      const result = await writeAboutHomes(draft.personId, picked).catch(() => ({ chatId: undefined, error: "failed" as const }));
      // Replaced, so "back" leads to the requests and not to this screen again.
      if (result.chatId) router.replace(`/chats/${result.chatId}`);
      else setError(result.error ?? "failed");
    });
  }

  return (
    <section className="fixed inset-x-0 top-0 z-[60] flex h-dvh flex-col overflow-hidden bg-white lg:static lg:z-auto lg:h-[calc(100dvh-10rem)] lg:min-h-[26rem] lg:rounded-lg lg:border lg:border-line/80">
      <header className="flex items-center gap-2.5 border-b border-line px-3 py-2.5 lg:px-4">
        <Link href="/leads" aria-label={t("chats.backToRequests")} className="-ml-1 flex size-10 shrink-0 items-center justify-center rounded-full text-ocean transition hover:bg-sand">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
        <h2 className="min-w-0 flex-1 truncate font-display text-base font-semibold text-charcoal">{draft.areas.join(", ") || t("chats.renter")}</h2>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-foam/60 px-3 py-4 text-sm lg:px-4">
        <LeadDetails lead={{ ...draft, kind: "similar", areaName: null }} />
        {homes.length ? (
          <fieldset disabled={pending || readOnly} className="mt-5 min-w-0">
            <legend className="font-semibold text-charcoal">{t("leads.pickHomes")}</legend>
            <p className="mt-0.5 text-muted">{t("leads.pickHint", { max: MAX_FIRST_HOMES })}</p>
            <ul className="mt-2 divide-y divide-line/70 rounded-md border border-line/80 bg-white">
              {homes.map((h) => {
                const on = picked.includes(h.id);
                return (
                  <li key={h.id}>
                    <label className="flex min-h-11 cursor-pointer items-start gap-3 px-3 py-2.5 has-[:disabled]:cursor-not-allowed">
                      <input
                        type="checkbox"
                        className="mt-0.5 size-4 shrink-0 accent-ocean"
                        checked={on}
                        disabled={!on && picked.length >= MAX_FIRST_HOMES}
                        onChange={() => setPicked((p) => (on ? p.filter((id) => id !== h.id) : [...p, h.id]))}
                      />
                      <span className="min-w-0">
                        <span className="block font-medium text-charcoal">{h.title}</span>
                        <span className="block text-muted">
                          {[h.priceUsd ? formatUsd(h.priceUsd) : null, h.bedrooms == null ? null : beds(h.bedrooms)].filter(Boolean).join(" · ")}
                        </span>
                        {h.fit.level === "poor" ? (
                          <span className="mt-1 block">
                            <LeadFitBadge fit={h.fit} />
                          </span>
                        ) : null}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ) : (
          <p className="mt-5 text-muted">
            {t("leads.noCloseHome")}{" "}
            <Link href="/listings/new" className="font-medium text-ocean hover:underline">
              {t("leads.addHome")}
            </Link>
          </p>
        )}
        {chosen.length ? (
          <div className="mt-5 flex flex-col items-end">
            <p className="mb-1 px-1 text-xs text-muted">{t("leads.firstMessage")}</p>
            <p lang="en" className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-ocean px-3.5 py-2 text-[15px] leading-snug text-white [overflow-wrap:anywhere] sm:max-w-[75%]">
              {firstMessage(chosen)}
            </p>
          </div>
        ) : null}
      </div>

      {homes.length ? (
        <div className="border-t border-line/70 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:px-4">
          {error ? (
            <p role="alert" className="mb-2 text-sm text-coral-deep">
              {error === "match" ? t("leads.notClose") : t(`chats.error.${error}`, { found: "" })}
            </p>
          ) : null}
          <Button type="button" className="w-full" disabled={!picked.length || readOnly} loading={pending} onClick={send}>
            {t(picked.length ? "chats.send" : "leads.pickFirst")}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
