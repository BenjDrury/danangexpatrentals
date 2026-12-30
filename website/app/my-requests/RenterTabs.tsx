"use client";

import Link from "@/components/Link";
import { usePick } from "@/components/useLang";

/** The two pages of a renter account. */
export function RenterTabs({ active, unread = 0 }: { active: "requests" | "messages"; unread?: number }) {
  const t = usePick();
  const tab = (on: boolean) =>
    `-mb-px inline-flex items-center gap-2 border-b-2 px-1 pb-3 font-display text-lg font-semibold tracking-tight transition sm:text-xl ${
      on ? "border-ocean text-charcoal" : "border-transparent text-muted hover:text-charcoal"
    }`;
  return (
    <nav className="flex gap-6 border-b border-line" aria-label={t("Your account", "Tài khoản của bạn")}>
      <Link href="/my-requests" prefetch={false} className={tab(active === "requests")} aria-current={active === "requests" ? "page" : undefined}>
        {t("My requests", "Yêu cầu của tôi")}
      </Link>
      <Link href="/messages" prefetch={false} className={tab(active === "messages")} aria-current={active === "messages" ? "page" : undefined}>
        {t("Messages", "Tin nhắn")}
        {unread ? <span className="rounded-full bg-ocean px-2 text-xs font-bold leading-5 text-white">{unread}</span> : null}
      </Link>
    </nav>
  );
}
