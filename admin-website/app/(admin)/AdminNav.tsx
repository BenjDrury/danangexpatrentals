"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/analytics", label: "Analytics" },
  { href: "/leads", label: "Leads" },
  { href: "/partner-applications", label: "Partners" },
  { href: "/apartments", label: "Apartments" },
  { href: "/scraping", label: "Scraping" },
  { href: "/areas", label: "Areas" },
  { href: "/apartment-types", label: "Types" },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto" aria-label="Admin">
      {LINKS.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`relative shrink-0 rounded-t-md px-3 py-2 text-sm font-medium transition ${
              active
                ? "text-ocean"
                : "text-muted hover:text-charcoal"
            }`}
          >
            {link.label}
            {active ? (
              <span
                className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-ocean"
                aria-hidden
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
