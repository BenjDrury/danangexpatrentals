"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { InboxTour } from "@/components/onboarding/InboxTour";
import { PageHeader } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";

/** Heading of Messages with its two parts: the chats, and renters the company can start a chat with. */
export function MessagesTop({ tab, action }: { tab: "chats" | "requests"; action?: ReactNode }) {
  const { t } = useLocale();
  const tabs = [
    { key: "chats", href: "/chats", label: t("chats.tabChats") },
    { key: "requests", href: "/leads", label: t("chats.tabRequests") },
  ];
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <PageHeader title={t("chats.title")} subtitle={t(tab === "chats" ? "chats.subtitle" : "leads.subtitle")} meta={<InboxTour />} />
        {action}
      </div>
      <nav aria-label={t("chats.title")} className="flex gap-1 border-b border-line">
        {tabs.map((x) => (
          <Link
            key={x.key}
            href={x.href}
            aria-current={x.key === tab ? "page" : undefined}
            className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-semibold transition ${
              x.key === tab ? "border-ocean text-ocean" : "border-transparent text-muted hover:text-charcoal"
            }`}
          >
            {x.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
