"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";

export const SETTINGS_LINKS: { href: string; key: MessageKey }[] = [
  { href: "/settings", key: "nav.settings.company" },
  { href: "/settings/team", key: "nav.settings.team" },
  { href: "/settings/reminders", key: "nav.settings.reminders" },
];

export const LINKS: { href: string; key: MessageKey }[] = [
  { href: "/", key: "nav.home" },
  { href: "/chats", key: "nav.chats" },
  { href: "/listings", key: "nav.listings" },
  { href: "/contacts", key: "nav.contacts" },
  { href: "/guides", key: "nav.guides" },
];

/** Below the settings: who is behind the platform, and how it does. */
export const ABOUT_LINKS: { href: string; key: MessageKey }[] = [
  { href: "/about", key: "nav.about" },
  { href: "/performance", key: "nav.performance" },
];

export const ADMIN_LINKS: { href: string; key: MessageKey }[] = [
  { href: "/admin/approvals", key: "nav.approvals" },
  { href: "/admin/partners", key: "nav.admin" },
];

export function isActiveLink(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  // Open requests are the second tab of Messages.
  return pathname === href || pathname.startsWith(`${href}/`) || (href === "/chats" && pathname === "/leads");
}

/** How many chat messages wait for an answer. Checked on every page change and once a minute while the tab is visible. */
export function useUnreadChats(on: boolean): number {
  const pathname = usePathname();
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

const linkClass = "block rounded-md px-3 py-2 text-sm font-medium transition";
const tone = (active: boolean) => (active ? "bg-ocean/10 text-ocean" : "text-muted hover:bg-ocean/5 hover:text-charcoal");

/** The menu beside the page on a wide screen. Phones and tablets have MobileNav. */
export function StudioNav({ isAdmin, unread }: { isAdmin?: boolean; unread: number }) {
  const pathname = usePathname();
  const { t } = useLocale();

  return (
    <nav className="hidden flex-col gap-0.5 lg:flex" aria-label={t("nav.aria")}>
      {LINKS.map((link) => {
        const active = isActiveLink(link.href, pathname);
        return (
          <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined} className={`${linkClass} ${tone(active)}`}>
            {t(link.key)}
            {link.href === "/chats" && unread ? (
              <span className="ml-1.5 rounded-full bg-coral px-1.5 text-xs font-bold leading-5 text-white" aria-label={t("chats.unread", { count: unread })}>
                {unread}
              </span>
            ) : null}
          </Link>
        );
      })}
      <Link
        href="/settings"
        className={`${linkClass} ${isActiveLink("/settings", pathname) ? "text-ocean" : "text-muted hover:bg-ocean/5 hover:text-charcoal"}`}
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
            className={`block rounded-md py-1.5 pl-7 pr-3 text-sm transition ${active ? "font-medium" : ""} ${tone(active)}`}
          >
            {t(link.key)}
          </Link>
        );
      })}
      {ABOUT_LINKS.map((link) => (
        <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={`${linkClass} ${tone(pathname === link.href)}`}>
          {t(link.key)}
        </Link>
      ))}
      {isAdmin
        ? ADMIN_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`block rounded-md px-3 py-2 text-sm font-semibold transition ${
                isActiveLink(link.href, pathname) ? "bg-admin-soft text-admin-deep shadow-sm" : "text-admin/80 hover:bg-admin-soft/70 hover:text-admin-deep"
              }`}
            >
              {t(link.key)}
            </Link>
          ))
        : null}
    </nav>
  );
}
