"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatUsd } from "types";
import { writeAboutHomes } from "@/app/(studio)/chats/actions";
import { Button } from "@/components/ui";
import type { ChatErrorCode } from "@/lib/data/chats";
import type { CloseHome } from "@/lib/data/leads";
import { firstMessage } from "@/lib/first-message";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { MAX_FIRST_HOMES } from "@/lib/request-match";
import { LeadFitBadge } from "./LeadFitBadge";

/** The way to write to a renter first: pick homes that are close to their request, and the chat opens with those. */
export function HomePicker({ personId, homes, readOnly }: { personId: string; homes: CloseHome[]; readOnly: boolean }) {
  const { t } = useLocale();
  const router = useRouter();
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState<ChatErrorCode | "match" | null>(null);
  const [pending, start] = useTransition();

  if (!homes.length) {
    return (
      <p className="rounded-md bg-sand/50 px-3 py-2.5 text-sm text-muted">
        {t("leads.noCloseHome")}{" "}
        <Link href="/listings/new" className="font-medium text-ocean hover:underline">
          {t("leads.addHome")}
        </Link>
      </p>
    );
  }

  // In the order they were picked: the first one gets the card in the chat.
  const chosen = picked.flatMap((id) => homes.find((h) => h.id === id) ?? []);
  const beds = (n: number) => (n === 0 ? t("leads.studio") : n === 1 ? t("leads.bedroom") : t("leads.bedrooms", { count: n }));

  function send() {
    setError(null);
    start(async () => {
      const result = await writeAboutHomes(personId, picked).catch(() => ({ chatId: undefined, error: "failed" as const }));
      if (result.chatId) router.push(`/chats/${result.chatId}`);
      else setError(result.error ?? "failed");
    });
  }

  return (
    <fieldset disabled={pending || readOnly} className="min-w-0 rounded-md bg-sand/50 px-3 py-3 text-sm">
      <legend className="sr-only">{t("leads.pickHomes")}</legend>
      <p className="font-semibold text-charcoal" aria-hidden>
        {t("leads.pickHomes")}
      </p>
      <p className="mt-0.5 text-muted">{t("leads.pickHint", { max: MAX_FIRST_HOMES })}</p>
      <ul className="mt-2 max-h-72 divide-y divide-line/70 overflow-y-auto rounded-md border border-line/80 bg-white">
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
      {chosen.length ? (
        <div className="mt-3">
          <p className="text-xs font-semibold text-muted">{t("leads.firstMessage")}</p>
          <p lang="en" className="mt-1 whitespace-pre-wrap rounded-md border border-line/80 bg-white px-3 py-2 text-charcoal [overflow-wrap:anywhere]">
            {firstMessage(chosen)}
          </p>
        </div>
      ) : null}
      <Button type="button" size="sm" className="mt-3" disabled={!picked.length || readOnly} loading={pending} onClick={send}>
        {t("leads.sendFirst")}
      </Button>
      {error ? (
        <p role="alert" className="mt-2 text-coral-deep">
          {error === "match" ? t("leads.notClose") : t(`chats.error.${error}`, { found: "" })}
        </p>
      ) : null}
    </fieldset>
  );
}
