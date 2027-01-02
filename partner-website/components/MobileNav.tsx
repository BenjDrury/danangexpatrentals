"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { SignOutButton } from "@/components/SignOutButton";
import { ABOUT_LINKS, ADMIN_LINKS, LINKS, SETTINGS_LINKS, isActiveLink } from "@/components/StudioNav";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";

const ICONS: Record<string, string> = {
  "/": "M3.5 11.5L12 4.5l8.5 7M6 9.8V19.5h12V9.8M10 19.5v-5h4v5",
  "/chats": "M20 4H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h3v4l5-4h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1z",
  "/listings": "M5 20V5a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v15M3 20h18M9 8h2M13 8h2M9 12h2M13 12h2M10 20v-4h4v4",
  "/contacts": "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0",
};
const MENU_ICON = "M4 7h16M4 12h16M4 17h16";

/** These have their own button in the bar, everything else is in the menu. */
const BAR = LINKS.filter((l) => l.href in ICONS);
const REST = LINKS.filter((l) => !(l.href in ICONS));

const item = "flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

/** The menu on a phone: the main pages at the bottom, within reach of a thumb, and the rest behind "Menu". */
export function MobileNav({ isAdmin, unread, email }: { isAdmin?: boolean; unread: number; email?: string | null }) {
  const pathname = usePathname();
  const { t } = useLocale();
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  const inBar = BAR.some((l) => isActiveLink(l.href, pathname));

  const row = (link: { href: string; key: MessageKey }, admin = false) => (
    <Link
      key={link.href}
      href={link.href}
      onClick={close}
      aria-current={pathname === link.href ? "page" : undefined}
      className={`flex min-h-12 items-center rounded-lg px-3 text-base font-medium ${
        admin ? "text-admin-deep" : pathname === link.href ? "bg-ocean/10 text-ocean" : "text-charcoal"
      }`}
    >
      {t(link.key)}
    </Link>
  );

  return (
    <div className="lg:hidden print:hidden">
      <nav
        aria-label={t("nav.aria")}
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white px-1 pb-[env(safe-area-inset-bottom)]"
      >
        {BAR.map((link) => {
          const active = isActiveLink(link.href, pathname);
          return (
            <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined} className={`${item} ${active ? "text-ocean" : "text-muted"}`}>
              <span className="relative">
                <Icon d={ICONS[link.href]} />
                {link.href === "/chats" && unread ? (
                  <span className="absolute -right-2.5 -top-1 rounded-full bg-coral px-1.5 text-[0.7rem] font-bold leading-[1.125rem] text-white" aria-label={t("chats.unread", { count: unread })}>
                    {unread}
                  </span>
                ) : null}
              </span>
              <span className="max-w-full truncate">{t(link.key)}</span>
            </Link>
          );
        })}
        <button type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()} className={`${item} ${inBar ? "text-muted" : "text-ocean"}`}>
          <Icon d={MENU_ICON} />
          <span>{t("nav.menu")}</span>
        </button>
      </nav>

      <dialog
        ref={menu}
        aria-label={t("nav.menu")}
        // The dialog fills its own box, so a tap on the element itself is a tap beside it.
        onClick={(e) => e.target === e.currentTarget && close()}
        className="mx-0 mb-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-2xl bg-white p-0 text-charcoal shadow-2xl backdrop:bg-charcoal/50"
      >
        <div className="px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
          <div className="flex items-center justify-between gap-3 pl-3">
            <p className="min-w-0 truncate text-sm text-muted">{email}</p>
            <button type="button" onClick={close} aria-label={t("nav.closeMenu")} className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted">
              <Icon d="M7 7l10 10M17 7L7 17" />
            </button>
          </div>
          {REST.map((l) => row(l))}
          {ABOUT_LINKS.map((l) => row(l))}
          <p className="mt-2 border-t border-line px-3 pt-3 text-sm font-semibold text-muted">{t("nav.settings")}</p>
          {SETTINGS_LINKS.map((l) => row(l))}
          {isAdmin ? <div className="mt-2 border-t border-line pt-2">{ADMIN_LINKS.map((l) => row(l, true))}</div> : null}
          <div className="mt-2 border-t border-line pt-2">
            <button
              type="button"
              onClick={() => {
                close();
                window.dispatchEvent(new Event("open-feedback"));
              }}
              className="flex min-h-12 w-full items-center rounded-lg px-3 text-base font-medium text-ocean"
            >
              {t("feedback.open")}
            </button>
            <SignOutButton className="flex min-h-12 w-full items-center rounded-lg px-3 text-base font-medium text-muted" />
          </div>
        </div>
      </dialog>
    </div>
  );
}
