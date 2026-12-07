"use client";

import { useState, type ReactNode } from "react";

/**
 * One scannable line (title, meta, actions) that opens to show details.
 * Details are optional — rows with none render as a plain line.
 */
export function ExpandableRow({
  title,
  meta,
  actions,
  details,
  footer,
}: {
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  details?: { label: string; value: ReactNode }[];
  /** Controls shown under the details when the row is open. */
  footer?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rows = (details ?? []).filter(
    (d) => d.value !== null && d.value !== undefined && d.value !== ""
  );

  const expandable = rows.length > 0 || Boolean(footer);

  return (
    <li className="surface transition hover:border-ocean/30">
      <div className="flex items-center gap-3 px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => expandable && setOpen((o) => !o)}
          aria-expanded={expandable ? open : undefined}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium text-charcoal">{title}</span>
            {meta ? <span className="mt-0.5 block truncate text-sm text-muted">{meta}</span> : null}
          </span>
          {expandable ? (
            <svg
              viewBox="0 0 20 20"
              className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="m5 8 5 5 5-5" />
            </svg>
          ) : null}
        </button>
        {actions}
      </div>
      {open && rows.length > 0 ? (
        <dl className="grid gap-x-6 gap-y-3 border-t border-line/70 px-4 py-4 text-sm sm:grid-cols-2 sm:px-5">
          {rows.map((d) => (
            <div key={d.label} className="min-w-0">
              <dt className="text-xs font-medium text-muted">{d.label}</dt>
              <dd className="mt-0.5 break-words text-charcoal">{d.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {open && footer ? <div className="border-t border-line/70 px-4 py-4 sm:px-5">{footer}</div> : null}
    </li>
  );
}
