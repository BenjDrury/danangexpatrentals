"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { CopyDeepLinkButton } from "@/components/CopyDeepLinkButton";
import { FeedbackButton } from "@/components/FeedbackButton";
import { LanguageFeedbackLayer } from "@/components/LanguageFeedbackLayer";
import { SignOutButton } from "@/components/SignOutButton";
import { MobileNav } from "@/components/MobileNav";
import { StudioNav, useUnreadChats } from "@/components/StudioNav";
import { LangToggle } from "@/components/LangToggle";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function StudioShell({
  companyName,
  email,
  isAdmin,
  estateCompanyId,
  children,
}: {
  companyName: string | null;
  email?: string | null;
  isAdmin?: boolean;
  /** Active company (cookie or admin default) — enables deep-link copy for admins. */
  estateCompanyId?: string | null;
  children: React.ReactNode;
}) {
  const { t } = useLocale();
  // On a phone the button would lie on top of the box where a chat message is typed.
  const inChat = usePathname().startsWith("/chats/");

  const unread = useUnreadChats(!!estateCompanyId);

  return (
    <div className="studio-atmosphere relative min-h-screen">
      <div className="studio-grain pointer-events-none absolute inset-0 opacity-30" aria-hidden />
      <header className="sticky top-0 z-30 border-b border-line/70 bg-foam/85 backdrop-blur-md lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-60 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r">
        {isAdmin ? (
          <div className="admin-stripe h-0.5 w-full shrink-0" aria-hidden />
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5 sm:px-6 lg:flex-1 lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:gap-5 lg:px-3 lg:py-5">
            <div className="min-w-0 flex-1 lg:flex-none lg:px-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-ocean">
                  {t("brand.studio")}
                </p>
                {isAdmin ? (
                  <span className="rounded bg-admin-soft px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-admin-deep">
                    {t("admin.badge")}
                  </span>
                ) : null}
                {isAdmin && estateCompanyId ? (
                  <Suspense fallback={null}>
                    <CopyDeepLinkButton companyId={estateCompanyId} />
                  </Suspense>
                ) : null}
              </div>
              <p className="mt-0.5 truncate font-display text-base font-semibold text-charcoal sm:text-lg">
                {companyName ||
                  (isAdmin ? t("admin.headerTitle") : t("home.partnerFallback"))}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:order-last lg:mt-auto lg:flex-col lg:items-start lg:border-t lg:border-line/70 lg:px-3 lg:pt-4">
              <LangToggle />
              <span className="hidden max-w-full truncate text-xs text-muted lg:inline">
                {email}
              </span>
              <SignOutButton className="hidden text-sm font-medium text-muted transition hover:text-charcoal lg:block" />
            </div>
          <div className="hidden w-full min-w-0 lg:block">
            <StudioNav isAdmin={isAdmin} unread={unread} />
          </div>
        </div>
      </header>
      <div className="lg:pl-60">
        <main className="relative mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:pb-24">{children}</main>
      </div>
      <MobileNav isAdmin={isAdmin} unread={unread} email={email} />
      <div className={inChat ? "hidden lg:block" : ""}>
        <FeedbackButton />
      </div>
      {isAdmin ? <LanguageFeedbackLayer /> : null}
    </div>
  );
}
