"use client";

import { useMemo, useState, useTransition } from "react";
import type { AdminApartmentRow } from "@/lib/data/apartments";
import { SearchInput } from "@/components/SearchInput";
import { approveListing } from "./actions";

type ApartmentsListProps = {
  apartments: AdminApartmentRow[];
  areaNames: Record<string, string>;
  studioUrl: string;
};

const TYPE_LABEL: Record<string, string> = {
  apartment: "Apartment",
  house: "House",
  villa: "Villa",
  serviced: "Serviced",
};

const STATUS_LABEL: Record<string, string> = { pending_review: "waiting for approval" };

function ApproveButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button
        type="button"
        disabled={pending}
        className="btn-primary whitespace-nowrap"
        onClick={() =>
          start(async () => {
            setError(null);
            const result = await approveListing(id);
            if (result.error) setError(result.error);
          })
        }
      >
        {pending ? "Approving…" : "Approve"}
      </button>
      {error ? (
        <p className="mt-1 text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}

export function ApartmentsList({ apartments, areaNames, studioUrl }: ApartmentsListProps) {
  const [query, setQuery] = useState("");
  const [areaId, setAreaId] = useState("all");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [source, setSource] = useState("all");
  const [maxLease, setMaxLease] = useState("any");
  const [reviewOnly, setReviewOnly] = useState(false);

  const areaOptions = useMemo(() => {
    const ids = new Set(apartments.map((a) => a.area_id).filter(Boolean));
    return [...ids]
      .map((id) => ({ id, name: areaNames[id] ?? id }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [apartments, areaNames]);

  const statuses = useMemo(
    () => [...new Set(apartments.map((a) => a.status).filter(Boolean))] as string[],
    [apartments],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const lease = maxLease === "any" ? null : Number(maxLease);
    return apartments.filter((apt) => {
      if (areaId !== "all" && apt.area_id !== areaId) return false;
      if (type !== "all" && apt.property_type !== type) return false;
      if (status !== "all" && apt.status !== status) return false;
      if (source === "scraped" && !apt.scraped) return false;
      if (source === "manual" && apt.scraped) return false;
      if (lease != null && (apt.min_lease_months == null || apt.min_lease_months > lease)) return false;
      if (reviewOnly && apt.review.length === 0) return false;
      if (!q) return true;
      return [apt.title, apt.company_name ?? "", areaNames[apt.area_id] ?? "", String(apt.price)].join(" ").toLowerCase().includes(q);
    });
  }, [apartments, query, areaId, type, status, source, maxLease, reviewOnly, areaNames]);

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap gap-2">
        <div className="min-w-[14rem] flex-1">
          <SearchInput value={query} onChange={setQuery} placeholder="Search title, realtor, area, price…" />
        </div>
        <select value={areaId} onChange={(e) => setAreaId(e.target.value)} className="field-select" aria-label="Filter by area">
          <option value="all">All areas</option>
          {areaOptions.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)} className="field-select" aria-label="Filter by type">
          <option value="all">All types</option>
          {Object.entries(TYPE_LABEL).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select value={maxLease} onChange={(e) => setMaxLease(e.target.value)} className="field-select" aria-label="Maximum minimum lease">
          <option value="any">Any lease</option>
          {[1, 3, 6, 12].map((m) => (
            <option key={m} value={m}>
              Min lease ≤ {m} mo
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="field-select" aria-label="Filter by status">
          <option value="all">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s] ?? s}
            </option>
          ))}
        </select>
        <select value={source} onChange={(e) => setSource(e.target.value)} className="field-select" aria-label="Filter by source">
          <option value="all">All sources</option>
          <option value="scraped">Scraped</option>
          <option value="manual">Manual</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={reviewOnly} onChange={(e) => setReviewOnly(e.target.checked)} />
          Needs review
        </label>
      </div>

      <div className="surface overflow-hidden">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-muted">No apartments match.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-line/80">
              <thead className="bg-sand/50">
                <tr>
                  {["Title", "Area", "Type", "Min lease", "Status", "Price", "Size", ""].map((h, i) => (
                    <th
                      key={h || "actions"}
                      className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted ${
                        i >= 5 ? "text-right" : "text-left"
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {filtered.map((apt) => (
                  <tr key={apt.id} className="transition hover:bg-sand/30">
                    <td className="px-4 py-3">
                      <span className="font-medium text-charcoal">{apt.title}</span>
                      <span className="ml-2 text-xs text-muted">{apt.bedrooms} BR</span>
                      {apt.review.length > 0 && (
                        <span
                          className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800"
                          title={apt.review.join("\n")}
                        >
                          review
                        </span>
                      )}
                      {apt.company_name ? <span className="block text-xs text-muted">{apt.company_name}</span> : null}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted">{areaNames[apt.area_id] ?? apt.area_id}</td>
                    <td className="px-4 py-3 text-sm text-muted">
                      {apt.property_type ? TYPE_LABEL[apt.property_type] ?? apt.property_type : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted">
                      {apt.min_lease_months != null ? `${apt.min_lease_months} mo` : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted">{apt.status ? STATUS_LABEL[apt.status] ?? apt.status : "—"}</td>
                    <td className="px-4 py-3 text-right text-sm font-medium tabular-nums text-charcoal">${apt.price}</td>
                    <td className="px-4 py-3 text-right text-sm tabular-nums text-muted">
                      {apt.size_sqm != null ? `${apt.size_sqm} m²` : "—"}
                    </td>
                    <td className="px-4 py-3 text-right text-sm">
                      <div className="flex items-center justify-end gap-3">
                        {apt.company_id ? (
                          <a
                            href={`${studioUrl}/admin/view?company=${apt.company_id}&next=${encodeURIComponent(`/listings/${apt.id}`)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="whitespace-nowrap text-ocean hover:underline"
                          >
                            Manage ↗
                          </a>
                        ) : null}
                        {apt.status === "pending_review" ? <ApproveButton id={apt.id} /> : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-xs text-muted">
        {filtered.length} of {apartments.length} apartments
      </p>
    </div>
  );
}
