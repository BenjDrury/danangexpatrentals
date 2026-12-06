"use client";

import { useMemo, useState } from "react";
import type { Apartment } from "types";
import { SearchInput } from "@/components/SearchInput";

type ApartmentsListProps = {
  apartments: Apartment[];
  areaNames: Record<string, string>;
  /** Kept for the page's existing data contract; search covers features. */
  allFeatures: string[];
};

export function ApartmentsList({ apartments, areaNames }: ApartmentsListProps) {
  const [query, setQuery] = useState("");
  const [areaId, setAreaId] = useState("all");

  const areaOptions = useMemo(() => {
    const ids = new Set(apartments.map((a) => a.area_id).filter(Boolean));
    return [...ids]
      .map((id) => ({ id, name: areaNames[id] ?? id }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [apartments, areaNames]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apartments.filter((apt) => {
      if (areaId !== "all" && apt.area_id !== areaId) return false;
      if (!q) return true;
      return [apt.title, areaNames[apt.area_id] ?? "", ...apt.features, String(apt.price)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [apartments, query, areaId, areaNames]);

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap gap-2">
        <div className="min-w-[14rem] flex-1">
          <SearchInput value={query} onChange={setQuery} placeholder="Search title, feature, price…" />
        </div>
        <select
          value={areaId}
          onChange={(e) => setAreaId(e.target.value)}
          className="field-select"
          aria-label="Filter by area"
        >
          <option value="all">All areas</option>
          {areaOptions.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <div className="surface overflow-hidden">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-muted">No apartments match.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-line/80">
              <thead className="bg-sand/50">
                <tr>
                  {["Title", "Area", "Price", "Size"].map((h, i) => (
                    <th
                      key={h}
                      className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted ${
                        i >= 2 ? "text-right" : "text-left"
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
                    </td>
                    <td className="px-4 py-3 text-sm text-muted">
                      {areaNames[apt.area_id] ?? apt.area_id}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium tabular-nums text-charcoal">
                      ${apt.price}
                    </td>
                    <td className="px-4 py-3 text-right text-sm tabular-nums text-muted">
                      {apt.size_sqm != null ? `${apt.size_sqm} m²` : "—"}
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
