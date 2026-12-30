"use client";

import { useState, useTransition } from "react";

export function ActionButton({
  action,
  label,
  className = "btn-secondary",
}: {
  action: () => Promise<{ error?: string }>;
  label: string;
  className?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        className={className}
        disabled={pending}
        onClick={() => start(async () => setError((await action()).error ?? null))}
      >
        {pending ? "One moment…" : label}
      </button>
      {error ? <span role="status" className="text-xs text-muted">{error}</span> : null}
    </span>
  );
}
