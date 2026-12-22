"use client";

import { whatsappHref, zaloHref } from "@/lib/contact-href";

export type Reachable = {
  phone?: string | null;
  whatsapp?: string | null;
  zalo?: string | null;
  email?: string | null;
};

/** A button per way to reach someone. `disabled` shows them without a link (the example lead). */
export function ContactButtons({
  person,
  message,
  prominent = false,
  disabled = false,
  onUse,
}: {
  person: Reachable;
  /** Prefilled WhatsApp text. Nothing is sent until they press send there. */
  message?: string;
  prominent?: boolean;
  disabled?: boolean;
  onUse?: (via: string) => void;
}) {
  const ways = [
    { via: "whatsapp", label: "WhatsApp", href: whatsappHref(person.whatsapp, message) },
    { via: "zalo", label: "Zalo", href: zaloHref(person.zalo) },
    { via: "phone", label: person.phone ?? "", href: person.phone ? `tel:${person.phone.replace(/[^\d+]/g, "")}` : null },
    { via: "email", label: "Email", href: person.email ? `mailto:${person.email}` : null },
  ].filter((w) => w.href);

  return (
    <div className="flex flex-wrap gap-2">
      {ways.map((way, i) => {
        const look = `inline-flex items-center rounded-md px-3 py-1.5 text-sm font-semibold ${
          prominent && i === 0 ? "bg-ocean text-white" : "border border-line bg-white text-ocean"
        }`;
        return disabled ? (
          <span key={way.via} className={`${look} cursor-not-allowed opacity-50`}>
            {way.label}
          </span>
        ) : (
          <a
            key={way.via}
            href={way.href!}
            target={way.href!.startsWith("https") ? "_blank" : undefined}
            rel="noopener noreferrer"
            onClick={() => onUse?.(way.via)}
            className={look}
          >
            {way.label}
          </a>
        );
      })}
    </div>
  );
}
