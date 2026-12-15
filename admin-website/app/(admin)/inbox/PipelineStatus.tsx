"use client";

import { useState, useTransition } from "react";
import { CUSTOMER_STATUSES, REALTOR_STATUSES } from "@/lib/pipeline";
import { setCustomerStatus, setRealtorStatus } from "./actions";

/** Status picker for a renter (customer) or a realtor. Changing it also notes it in linked threads. */
export function PipelineStatus({ kind, id, value }: { kind: "customer" | "realtor"; id: string; value: string }) {
  const [current, setCurrent] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const options = kind === "customer" ? CUSTOMER_STATUSES : REALTOR_STATUSES;
  return (
    <label className="block text-[11px] font-medium text-muted">
      {kind === "customer" ? "Lead status" : "Realtor status"}
      <select
        className="field-select mt-1 w-full !bg-white !py-2"
        value={current}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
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
        }}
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
