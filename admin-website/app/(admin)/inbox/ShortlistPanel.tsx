"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { setCustomerListing } from "./actions";

export type ShortlistRow = {
  apartmentId: string;
  title: string;
  url: string;
  priceDisplay: string | null;
  listingStatus: string | null;
  source: "request" | "manual";
  companyName: string | null;
  /** Link to the existing chat with this listing's realtor, if there is one. */
  chatHref: string | null;
  /** Opens the realtor's chat with a ready message forwarding this renter. */
  forwardHref: string | null;
};

/** The listings a renter is considering, with fast links to each realtor's chat. */
export function ShortlistPanel({
  customerId,
  items,
  options,
}: {
  customerId: string;
  items: ShortlistRow[];
  options: { id: string; label: string }[];
}) {
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const byLabel = useMemo(() => new Map(options.map((o) => [o.label, o.id])), [options]);
  const onList = new Set(items.map((i) => i.apartmentId));

  const change = (apartmentId: string, on: boolean) =>
    start(async () => {
      setError(null);
      const r = await setCustomerListing(customerId, apartmentId, on);
      if (r.error) setError(r.error);
      else if (on) setQuery("");
    });

  const picked = byLabel.get(query.trim());

  return (
    <div className="space-y-2">
      {items.length === 0 ? (
        <p className="text-xs text-muted">No listings yet. Add one to forward this renter to its realtor.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((i) => (
            <li key={i.apartmentId} className="rounded-quieter border border-line/70 bg-white px-3 py-2.5 text-xs">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <a href={i.url} target="_blank" rel="noopener noreferrer" className="line-clamp-2 font-medium text-charcoal hover:text-ocean">
                    {i.title}
                  </a>
                  <p className="mt-0.5 truncate text-muted">
                    {[i.priceDisplay, i.companyName ?? "No realtor", i.listingStatus === "draft" ? "draft" : null].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <button
                  type="button"
                  title="Remove from this renter's list"
                  disabled={pending}
                  onClick={() => change(i.apartmentId, false)}
                  className="-mr-1 -mt-0.5 px-1 text-base leading-none text-muted hover:text-red-600"
                >
                  ×
                </button>
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                {i.chatHref ? (
                  <Link href={i.chatHref} className="btn-secondary !px-2.5 !py-1 !text-[11px]">
                    Realtor chat
                  </Link>
                ) : null}
                {i.forwardHref ? (
                  <Link href={i.forwardHref} className="btn-primary !px-2.5 !py-1 !text-[11px]">
                    {i.chatHref ? "Forward lead" : "Start chat"}
                  </Link>
                ) : null}
                <span className="ml-auto text-[10px] text-muted">{i.source === "manual" ? "added by us" : "requested"}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          list={`listing-options-${customerId}`}
          className="field-input !mt-0 !py-1.5 text-xs"
          placeholder="Add a listing: type to search by title or realtor"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <datalist id={`listing-options-${customerId}`}>
          {options
            .filter((o) => !onList.has(o.id))
            .map((o) => (
              <option key={o.id} value={o.label} />
            ))}
        </datalist>
        <button
          type="button"
          className="btn-secondary !px-3 !py-1.5 !text-xs"
          disabled={pending || !picked}
          onClick={() => picked && change(picked, true)}
        >
          Add
        </button>
      </div>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
