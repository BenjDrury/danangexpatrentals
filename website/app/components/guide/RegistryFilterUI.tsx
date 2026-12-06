"use client";

import type { ReactNode } from "react";

export const selectClass =
  "w-full appearance-none rounded-full border border-line bg-white py-2.5 pl-4 pr-9 text-sm text-charcoal shadow-sm focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15";

export function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </label>
      <div className="relative">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          {children}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

export function PillToggle({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
        active
          ? "border-ocean bg-ocean text-white"
          : "border-line bg-white text-charcoal hover:border-ocean hover:text-ocean"
      }`}
    >
      {children}
      {count != null && (
        <span className={`ml-1.5 text-xs ${active ? "text-white/70" : "text-muted"}`}>{count}</span>
      )}
    </button>
  );
}

export function FilterPanel({
  children,
  active,
  onReset,
  shown,
  total,
}: {
  children: ReactNode;
  active: boolean;
  onReset: () => void;
  shown: number;
  total: number;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_6px_24px_rgba(42,42,40,0.03)] sm:p-5">
      {children}
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-sm">
        <p className="text-muted">
          Showing <span className="font-medium text-charcoal">{shown}</span> of {total}
        </p>
        {active && (
          <button type="button" onClick={onReset} className="font-medium text-ocean transition hover:text-ocean-deep">
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
