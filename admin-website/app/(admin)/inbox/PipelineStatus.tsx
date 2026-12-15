"use client";

import { useEffect, useState, useTransition } from "react";
import { CUSTOMER_STATUSES, REALTOR_STATUSES } from "@/lib/pipeline";
import { setCustomerStatus, setRealtorStatus } from "./actions";
import { STATUS_STYLE } from "./ui";

/** Status picker for a renter (customer) or a realtor. Changing it also notes it in linked threads. */
export function PipelineStatus({
  kind,
  id,
  value,
  compact = false,
}: {
  kind: "customer" | "realtor";
  id: string;
  value: string;
  /** A small pill-shaped picker for the chat header. */
  compact?: boolean;
}) {
  const [current, setCurrent] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  // The header and the details sidebar both show this picker; follow the saved value after a refresh.
  useEffect(() => setCurrent(value), [value]);
  const options = kind === "customer" ? CUSTOMER_STATUSES : REALTOR_STATUSES;
  const onChange = (next: string) => {
    const prev = current;
    setCurrent(next);
    setError(null);
    start(async () => {
      const r = kind === "customer" ? await setCustomerStatus(id, next) : await setRealtorStatus(id, next);
      if (r.error) {
        setCurrent(prev);
        setError(r.error);
      }
    });
  };
  if (compact) {
    return (
      <span className="relative inline-flex shrink-0 items-center" title={error ?? (kind === "customer" ? "Lead status" : "Realtor status")}>
        <select
          aria-label={kind === "customer" ? "Lead status" : "Realtor status"}
          value={current}
          disabled={pending}
          onChange={(e) => onChange(e.target.value)}
          className={`cursor-pointer appearance-none rounded-full border-0 py-0.5 pl-2 pr-5 text-[11px] font-semibold outline-none ring-ocean/30 focus:ring-2 ${
            STATUS_STYLE[current] ?? "bg-line/60 text-muted"
          } ${error ? "ring-2 ring-red-400" : ""}`}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 12 12" className="pointer-events-none absolute right-1.5 size-2.5 opacity-60" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M3 4.5 6 7.5 9 4.5" />
        </svg>
      </span>
    );
  }
  return (
    <label className="block text-[11px] font-medium text-muted">
      {kind === "customer" ? "Lead status" : "Realtor status"}
      <select
        className="field-select mt-1 w-full !bg-white !py-2"
        value={current}
        disabled={pending}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {pending ? <span className="mt-1 block text-muted">Saving…</span> : null}
      {error ? <span className="mt-1 block text-red-600">{error}</span> : null}
    </label>
  );
}
