import type { ReactNode } from "react";

export const authInput =
  "w-full rounded-quieter border border-line bg-foam px-4 py-3 text-base text-charcoal placeholder:text-muted/60 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15 transition";
export const authButton =
  "w-full rounded-quieter bg-ocean px-6 py-3.5 text-base font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-60";

export function AuthCard({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-[80vh] bg-foam px-4 pb-16 pt-28 sm:pt-36">
      <div className="mx-auto max-w-md rounded-soft border border-line bg-white p-6 sm:p-8">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-charcoal">{title}</h1>
        {children}
      </div>
    </div>
  );
}
