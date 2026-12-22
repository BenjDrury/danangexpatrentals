import { customerStatusLabel, realtorStatusLabel } from "@/lib/pipeline";

/** Shared, non-interactive bits of the inbox (used by server and client components). */

export const STATUS_STYLE: Record<string, string> = {
  open: "bg-ocean/10 text-ocean",
  waiting_realtor: "bg-amber-100 text-amber-800",
  closed: "bg-emerald-100 text-emerald-800",
  active: "bg-ocean/10 text-ocean",
  waiting_reply: "bg-amber-100 text-amber-800",
  requested_access: "bg-coral-soft text-coral-deep",
  login_offered: "bg-violet-100 text-violet-800",
  logged_in: "bg-emerald-100 text-emerald-800",
  lost: "bg-line/70 text-muted line-through",
};

export function StatusPill({ kind, status, className = "" }: { kind: "lead" | "partner"; status: string | null; className?: string }) {
  const s = status ?? (kind === "lead" ? "open" : "active");
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-semibold leading-4 ${STATUS_STYLE[s] ?? "bg-line/60 text-muted"} ${className}`}>
      {kind === "lead" ? customerStatusLabel(s) : realtorStatusLabel(s)}
    </span>
  );
}

function initials(name: string) {
  const clean = name.replace(/[^\p{L}\p{N}\s@.]/gu, " ").trim();
  if (clean.includes("@")) return clean[0]?.toUpperCase() ?? "?";
  const parts = clean.split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export function Avatar({ name, kind, size = "md" }: { name: string; kind: "lead" | "partner"; size?: "sm" | "md" }) {
  const dim = size === "sm" ? "size-8 text-[11px]" : "size-9 text-[11px]";
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${dim} ${
        kind === "lead" ? "bg-coral-soft text-coral-deep" : "bg-ocean/10 text-ocean-deep"
      }`}
    >
      {initials(name)}
    </span>
  );
}

export function KindLabel({ kind }: { kind: "lead" | "partner" }) {
  return <span>{kind === "lead" ? "Lead" : "Realtor"}</span>;
}

const STATUS_TEXT: Record<string, string> = {
  open: "text-muted",
  active: "text-muted",
  waiting_realtor: "text-amber-700",
  waiting_reply: "text-amber-700",
  requested_access: "text-coral-deep",
  login_offered: "text-violet-700",
  logged_in: "text-emerald-700",
  closed: "text-emerald-700",
  lost: "text-muted/70 line-through",
};

/** Quiet status: coloured text only, for dense lists. */
export function StatusText({ kind, status }: { kind: "lead" | "partner"; status: string | null }) {
  const s = status ?? (kind === "lead" ? "open" : "active");
  return (
    <span className={`shrink-0 text-[11px] font-medium ${STATUS_TEXT[s] ?? "text-muted"}`}>
      {kind === "lead" ? customerStatusLabel(s) : realtorStatusLabel(s)}
    </span>
  );
}
