"use client";

import Link from "@/components/Link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { capture } from "@/lib/analytics";
import { LanguageToggle } from "@/components/LanguageToggle";
import { T } from "@/components/T";
import { useRenterHint } from "@/app/components/RenterAccount";
import { twinPath } from "@/lib/landlord/content";

const NAV_LINKS: { label: string; vi?: string; href: string }[] = [
  { label: "Apartments", vi: "Căn hộ", href: "/apartments" },
  { label: "Neighbourhoods", vi: "Khu vực", href: "/areas" },
  { label: "Living Guides", vi: "Cẩm nang sống ở Đà Nẵng", href: "/moving-guide" },
];

const NAV_LINKS_VI: { label: string; vi?: string; href: string }[] = [
  { label: "Căn hộ", href: "/apartments" },
  { label: "Định giá cho thuê", href: "/chu-nha/dinh-gia-cho-thue" },
  { label: "Cẩm nang chủ nhà", href: "/chu-nha/huong-dan" },
];

function TwinToggle({ current, href }: { current: "vi" | "en"; href: string }) {
  const base = "flex h-8 min-w-[2.25rem] items-center justify-center rounded-md px-2 text-xs font-semibold tracking-wide transition";
  const on = { backgroundColor: "#2f6f7e", color: "#ffffff" };
  return (
    <div role="group" aria-label="Language / Ngôn ngữ" className="flex h-9 shrink-0 items-center gap-0.5 rounded-lg border border-line bg-white/70 p-0.5">
      {current === "en" ? (
        <>
          <span className={base} style={on} aria-current="true">EN</span>
          <Link href={href} hrefLang="vi" lang="vi" className={`${base} text-muted hover:text-charcoal`} aria-label="Chuyển sang tiếng Việt">VI</Link>
        </>
      ) : (
        <>
          <Link href={href} hrefLang="en" lang="en" className={`${base} text-muted hover:text-charcoal`} aria-label="Switch to English">EN</Link>
          <span className={base} style={on} aria-current="true">VI</span>
        </>
      )}
    </div>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-5 shrink-0" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" />
    </svg>
  );
}

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <span className="relative flex h-5 w-5 flex-col items-center justify-center gap-1">
      <span
        className={`block h-0.5 w-5 rounded-full bg-charcoal transition-all duration-300 ease-soft ${open ? "translate-y-1.5 rotate-45" : ""}`}
      />
      <span
        className={`block h-0.5 w-5 rounded-full bg-charcoal transition-all duration-300 ease-soft ${open ? "opacity-0" : "opacity-100"}`}
      />
      <span
        className={`block h-0.5 w-5 rounded-full bg-charcoal transition-all duration-300 ease-soft ${open ? "-translate-y-1.5 -rotate-45" : ""}`}
      />
    </span>
  );
}

export function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const twin = twinPath(pathname ?? "");
  // Landlord pages are real per-language URLs: the header toggle links between the twins.
  const isVi = pathname?.startsWith("/chu-nha") ?? false;
  const isLandlordEn = pathname?.startsWith("/landlords") ?? false;
  const links = isVi ? NAV_LINKS_VI : NAV_LINKS;
  const applyHref = isVi ? "/chu-nha/dang-ky" : isLandlordEn ? "/partners/apply" : "/partners";
  const exploreLabel = isVi ? "Xem căn hộ" : isLandlordEn ? "Explore apartments" : <T en="Explore apartments" vi="Xem căn hộ" />;
  const applyLabel = isLandlordEn ? "Apply to list" : isVi ? (
    "Đăng ký cho thuê"
  ) : (
    <T en="For realtors & owners" vi="Dành cho môi giới & chủ nhà" />
  );

  // Renters only: the landlord pages have no requests to follow.
  const signedIn = useRenterHint();
  const account =
    isVi || isLandlordEn
      ? null
      : signedIn
        ? { href: "/my-requests", label: <T en="My requests" vi="Yêu cầu của tôi" /> }
        : { href: "/sign-in", label: <T en="Sign in" vi="Đăng nhập" /> };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-soft ${
        scrolled || menuOpen
          ? "border-b border-line/80 bg-foam/95 shadow-[0_1px_0_rgba(42,42,40,0.04)] backdrop-blur-md"
          : "border-b border-transparent bg-foam/85 backdrop-blur-md"
      }`}
    >
      <div className="content-band flex h-16 items-center gap-4 sm:h-[4.25rem] lg:gap-8">
        <Link
          href="/"
          onClick={closeMenu}
          className="whitespace-nowrap font-display text-lg font-semibold tracking-tight text-charcoal transition hover:text-ocean focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean/40 focus-visible:ring-offset-2 sm:text-xl"
        >
          <span className="hidden sm:inline">Da Nang Expat Rentals</span>
          <span className="sm:hidden">DN Expat Rentals</span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-6 whitespace-nowrap md:flex" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() =>
                capture("nav_link_clicked", { href: link.href, label: link.label, source: "desktop" })
              }
              className="text-sm font-medium text-muted transition hover:text-charcoal"
            >
              {link.vi ? <T en={link.label} vi={link.vi} /> : link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
          <Link
            href={applyHref}
            onClick={() => {
              closeMenu();
              capture("partner_apply_clicked", { source: "nav_desktop" });
            }}
            className={`hidden whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-muted transition hover:text-charcoal ${account && signedIn ? "" : "xl:inline-flex"}`}
          >
            {applyLabel}
          </Link>
          {account ? (
            <Link
              href={account.href}
              prefetch={false}
              onClick={() => capture("nav_link_clicked", { href: account.href, label: signedIn ? "My requests" : "Sign in", source: "desktop" })}
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-muted transition hover:text-charcoal md:inline-flex"
            >
              <span className="lg:hidden">
                <PersonIcon />
              </span>
              <span className="sr-only lg:not-sr-only">{account.label}</span>
            </Link>
          ) : null}
          {twin ? <TwinToggle current={isVi ? "vi" : "en"} href={twin.href} /> : <LanguageToggle source="nav" />}
          <Link
            href="/apartments"
            onClick={() => {
              closeMenu();
              capture("explore_apartments_clicked", { source: "nav_desktop" });
            }}
            className="hidden whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition sm:inline-flex md:hidden lg:inline-flex"
            style={{ backgroundColor: "#2f6f7e", color: "#ffffff" }}
          >
            {exploreLabel}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-sand md:hidden"
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
          >
            <HamburgerIcon open={menuOpen} />
          </button>
        </div>
      </div>

      <div
        className={`border-t border-line bg-foam/98 backdrop-blur-md md:hidden ${
          menuOpen ? "visible opacity-100" : "invisible max-h-0 overflow-hidden opacity-0"
        } transition-all duration-300 ease-soft`}
      >
        <nav className="content-band py-5" aria-label="Mobile">
          <ul className="flex flex-col gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => {
                    closeMenu();
                    capture("nav_link_clicked", {
                      href: link.href,
                      label: link.label,
                      source: "mobile",
                    });
                  }}
                  className="block rounded-xl px-4 py-3 text-base font-medium text-charcoal hover:bg-sand"
                >
                  {link.vi ? <T en={link.label} vi={link.vi} /> : link.label}
                </Link>
              </li>
            ))}
            {account ? (
              <li>
                <Link
                  href={account.href}
                  prefetch={false}
                  onClick={() => {
                    closeMenu();
                    capture("nav_link_clicked", { href: account.href, label: signedIn ? "My requests" : "Sign in", source: "mobile" });
                  }}
                  className="block rounded-xl px-4 py-3 text-base font-medium text-charcoal hover:bg-sand"
                >
                  {account.label}
                </Link>
              </li>
            ) : null}
            <li className="mt-2 border-t border-line pt-3">
              <Link
                href="/apartments"
                onClick={() => {
                  closeMenu();
                  capture("explore_apartments_clicked", { source: "nav_mobile" });
                }}
                className="block rounded-xl px-4 py-3 text-center text-base font-semibold"
                style={{ backgroundColor: "#2f6f7e", color: "#ffffff" }}
              >
                {exploreLabel}
              </Link>
              <Link
                href={applyHref}
                onClick={() => {
                  closeMenu();
                  capture("partner_apply_clicked", { source: "nav_mobile" });
                }}
                className="mt-2 block rounded-xl border border-[#2f6f7e] px-4 py-3 text-center text-base font-semibold text-[#2f6f7e]"
              >
                {isLandlordEn ? "Apply to list" : isVi ? (
                  "Đăng ký cho thuê"
                ) : (
                  <T en="For realtors & owners: apply to list" vi="Môi giới & chủ nhà: đăng tin cho thuê" />
                )}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
