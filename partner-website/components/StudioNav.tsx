"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";

const SETTINGS_LINKS: { href: string; key: MessageKey }[] = [
  { href: "/settings", key: "nav.settings.company" },
  { href: "/settings/team", key: "nav.settings.team" },
  { href: "/settings/reminders", key: "nav.settings.reminders" },
];

const LINKS: { href: string; key: MessageKey }[] = [
  { href: "/", key: "nav.home" },
  { href: "/chats", key: "nav.chats" },
  { href: "/listings", key: "nav.listings" },
  { href: "/contacts", key: "nav.contacts" },
  { href: "/guides", key: "nav.guides" },
];

/** Below the settings: who is behind the platform, and how it does. */
const ABOUT_LINKS: { href: string; key: MessageKey }[] = [
  { href: "/about", key: "nav.about" },
  { href: "/performance", key: "nav.performance" },
];

/** How many chat messages wait for an answer. Checked on every page change and once a minute while the tab is visible. */
function useUnreadChats(on: boolean, pathname: string): number {
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!on) return;
    let gone = false;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const res = await fetch("/api/chats", { cache: "no-store" }).catch(() => null);
      const data = res?.ok ? ((await res.json().catch(() => null)) as { chats: { unread: number }[] } | null) : null;
      if (!gone && data) setUnread(data.chats.reduce((n, c) => n + c.unread, 0));
    };
    // A moment later, so an open chat has been marked as read.
    const first = setTimeout(check, 1500);
    const timer = setInterval(check, 60_000);
    // The chat page has fresher numbers whenever a message arrives or is read.
    const onCount = (e: Event) => setUnread((e as CustomEvent<number>).detail);
    window.addEventListener("chats-unread", onCount);
    return () => {
      gone = true;
      window.removeEventListener("chats-unread", onCount);
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [on, pathname]);
  return unread;
}

export function StudioNav({ isAdmin, hasCompany }: { isAdmin?: boolean; hasCompany: boolean }) {
  const pathname = usePathname();
  const unreadChats = useUnreadChats(hasCompany, pathname);
  const { t } = useLocale();
  const inSettings = pathname === "/settings" || pathname.startsWith("/settings/");

  return (
    <nav className="flex gap-0.5 overflow-x-auto [scrollbar-width:none] lg:flex-col lg:overflow-visible" aria-label={t("nav.aria")}>
      {LINKS.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname === link.href ||
              pathname.startsWith(`${link.href}/`) ||
              // Open requests are the second tab of Messages.
              (link.href === "/chats" && pathname === "/leads");
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`relative shrink-0 rounded-t-md px-3 py-2 text-sm font-medium transition lg:rounded-md ${
              active
                ? "text-ocean lg:bg-ocean/10"
                : "text-muted hover:text-charcoal lg:hover:bg-ocean/5"
            }`}
          >
            {t(link.key)}
            {link.href === "/chats" && unreadChats ? (
              <span className="ml-1.5 rounded-full bg-coral px-1.5 text-xs font-bold leading-5 text-white" aria-label={t("chats.unread", { count: unreadChats })}>
                {unreadChats}
              </span>
            ) : null}
            {active && (
              <span
                className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-ocean lg:hidden"
                aria-hidden
              />
            )}
          </Link>
        );
      })}
      {/* Desktop: heading with indented subsections. Mobile: one link, subsections once inside. */}
      <Link
        href="/settings"
        className={`relative shrink-0 rounded-t-md px-3 py-2 text-sm font-medium transition lg:rounded-md ${
          inSettings ? "text-ocean" : "text-muted hover:text-charcoal lg:hover:bg-ocean/5"
        }`}
      >
        {t("nav.settings")}
      </Link>
      {SETTINGS_LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-md px-3 py-2 text-sm transition lg:block lg:py-1.5 lg:pl-7 ${
              inSettings ? "block" : "hidden"
            } ${
              active
                ? "font-medium text-ocean lg:bg-ocean/10"
                : "text-muted hover:text-charcoal lg:hover:bg-ocean/5"
            }`}
          >
            {t(link.key)}
          </Link>
        );
      })}
      {ABOUT_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={pathname === link.href ? "page" : undefined}
          className={`relative shrink-0 rounded-t-md px-3 py-2 text-sm font-medium transition lg:rounded-md ${
            pathname === link.href ? "text-ocean lg:bg-ocean/10" : "text-muted hover:text-charcoal lg:hover:bg-ocean/5"
          }`}
        >
          {t(link.key)}
          {pathname === link.href && (
            <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-ocean lg:hidden" aria-hidden />
          )}
        </Link>
      ))}
      {isAdmin ? (
        <>
          <Link
            href="/admin/approvals"
            className={`relative shrink-0 rounded-md px-2.5 lg:px-3 lg:py-2 py-1.5 text-sm font-semibold transition ${
              pathname.startsWith("/admin/approvals")
                ? "bg-admin-soft text-admin-deep shadow-sm"
                : "text-admin/80 hover:bg-admin-soft/70 hover:text-admin-deep"
            }`}
          >
            {t("nav.approvals")}
            {pathname.startsWith("/admin/approvals") && (
              <span
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-admin lg:hidden"
                aria-hidden
              />
            )}
          </Link>
          <Link
            href="/admin/partners"
            className={`relative shrink-0 rounded-md px-2.5 lg:px-3 lg:py-2 py-1.5 text-sm font-semibold transition ${
              pathname.startsWith("/admin/partners")
                ? "bg-admin-soft text-admin-deep shadow-sm"
                : "text-admin/80 hover:bg-admin-soft/70 hover:text-admin-deep"
            }`}
          >
            {t("nav.admin")}
            {pathname.startsWith("/admin/partners") && (
              <span
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-admin lg:hidden"
                aria-hidden
              />
            )}
          </Link>
        </>
      ) : null}
    </nav>
  );
}
