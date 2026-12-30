"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/analytics", label: "Analytics" },
  { href: "/tasks", label: "Tasks" },
  { href: "/inbox", label: "Inbox" },
  { href: "/leads", label: "Leads" },
  { href: "/partner-applications", label: "Partners" },
  { href: "/feedback", label: "Feedback" },
  { href: "/facebook", label: "Facebook" },
  { href: "/snippets", label: "Snippets" },
  { href: "/apartments", label: "Apartments" },
  { href: "/scraping", label: "Scraping" },
  { href: "/areas", label: "Areas" },
  { href: "/apartment-types", label: "Types" },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-0.5 lg:overflow-visible" aria-label="Admin">
      {LINKS.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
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
            {link.label}
            {active ? (
              <span
                className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-ocean lg:hidden"
                aria-hidden
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
