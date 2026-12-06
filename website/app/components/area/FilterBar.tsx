"use client";

import { useState } from "react";
import { capture } from "@/lib/analytics";
import type { PropertyType, UtilitiesIncluded } from "types";

export type UnitFilter = "all" | "studio" | "1br" | "2br" | "3br";
export type SortOption = "recommended" | "price_asc" | "price_desc" | "newest";
export type PropertyTypeFilter = "all" | PropertyType;
export type UtilitiesFilter = "all" | UtilitiesIncluded | "included_or_partial";

export type AreaListFilters = {
  /** "all" or an area id. */
  areaId: string;
  unitType: UnitFilter;
  propertyType: PropertyTypeFilter;
  minPrice: number | null;
  maxPrice: number | null;
  furnishedOnly: boolean;
  /** Show listings whose required min lease is at most this many months (excludes unspecified). */
  maxLeaseMonths: number | null;
  /** Show listings whose deposit is at most this many months of rent (excludes unspecified). */
  maxDepositMonths: number | null;
  utilities: UtilitiesFilter;
  sort: SortOption;
};

export function createDefaultAreaListFilters(
  sort: SortOption = "recommended",
): AreaListFilters {
  return {
    areaId: "all",
    unitType: "all",
    propertyType: "all",
    minPrice: null,
    maxPrice: null,
    furnishedOnly: false,
    maxLeaseMonths: null,
    maxDepositMonths: null,
    utilities: "all",
    sort,
  };
}

export function areaListFiltersAreActive(
  filters: AreaListFilters,
  defaults: AreaListFilters,
): boolean {
  return (
    filters.areaId !== defaults.areaId ||
    filters.unitType !== defaults.unitType ||
    filters.propertyType !== defaults.propertyType ||
    filters.minPrice !== defaults.minPrice ||
    filters.maxPrice !== defaults.maxPrice ||
    filters.furnishedOnly !== defaults.furnishedOnly ||
    filters.maxLeaseMonths !== defaults.maxLeaseMonths ||
    filters.maxDepositMonths !== defaults.maxDepositMonths ||
    filters.utilities !== defaults.utilities ||
    filters.sort !== defaults.sort
  );
}

const UNIT_OPTIONS: { value: UnitFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "studio", label: "Studio" },
  { value: "1br", label: "1 BR" },
  { value: "2br", label: "2 BR" },
  { value: "3br", label: "3 BR" },
];

const PROPERTY_TYPE_OPTIONS: { value: PropertyTypeFilter; label: string }[] = [
  { value: "all", label: "All types" },
  { value: "apartment", label: "Apartment" },
  { value: "house", label: "House" },
  { value: "villa", label: "Villa" },
  { value: "serviced", label: "Serviced" },
];

const UTILITIES_OPTIONS: { value: UtilitiesFilter; label: string }[] = [
  { value: "all", label: "Any" },
  { value: "included_or_partial", label: "Included or partial" },
  { value: "included", label: "Fully included" },
  { value: "partial", label: "Partial" },
  { value: "not_included", label: "Not included" },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "recommended", label: "Best value" },
  { value: "price_asc", label: "Price: low → high" },
  { value: "price_desc", label: "Price: high → low" },
  { value: "newest", label: "Newest" },
];

const selectClass =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-charcoal transition focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15";
const inputClass =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted transition focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15";
const labelClass = "mb-1 block text-xs font-medium text-muted";

type FilterBarProps = {
  filters: AreaListFilters;
  onChange: (f: AreaListFilters) => void;
  /** Currency for labels */
  currencyLabel?: string;
  /** When provided, shows Reset filters when current filters differ. */
  defaults?: AreaListFilters;
};

export function FilterBar({
  filters,
  onChange,
  currencyLabel = "USD",
  defaults,
}: FilterBarProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  const update = (patch: Partial<AreaListFilters>) => {
    const next = { ...filters, ...patch };
    onChange(next);
    capture("apartment_filters_changed", {
      unit_type: next.unitType,
      property_type: next.propertyType,
      min_price: next.minPrice,
      max_price: next.maxPrice,
      furnished_only: next.furnishedOnly,
      max_lease_months: next.maxLeaseMonths,
      max_deposit_months: next.maxDepositMonths,
      utilities: next.utilities,
      sort: next.sort,
      changed: Object.keys(patch).join(","),
    });
  };

  const showReset = Boolean(defaults && areaListFiltersAreActive(filters, defaults));
  const moreActiveCount = [
    filters.propertyType !== "all",
    filters.furnishedOnly,
    filters.maxLeaseMonths !== null,
    filters.maxDepositMonths !== null,
    filters.utilities !== "all",
  ].filter(Boolean).length;

  const num = (v: string) => (v ? Number(v) : null);

  return (
    <div className="rounded-2xl border border-line bg-white p-3.5 shadow-[0_1px_2px_rgba(42,42,40,0.03)] sm:p-4">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Bedrooms">
          {UNIT_OPTIONS.map((o) => {
            const active = filters.unitType === o.value;
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={active}
                onClick={() => update({ unitType: o.value })}
                className={`rounded-full border px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "border-ocean bg-ocean text-white"
                    : "border-line bg-white text-charcoal hover:border-ocean/50"
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-end gap-2">
          <div className="w-24">
            <label className={labelClass}>Min {currencyLabel}</label>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={50}
              placeholder="Min"
              value={filters.minPrice ?? ""}
              onChange={(e) => update({ minPrice: num(e.target.value) })}
              className={inputClass}
            />
          </div>
          <span className="pb-2.5 text-muted" aria-hidden>
            –
          </span>
          <div className="w-24">
            <label className={labelClass}>Max {currencyLabel}</label>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={50}
              placeholder="Max"
              value={filters.maxPrice ?? ""}
              onChange={(e) => update({ maxPrice: num(e.target.value) })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="min-w-[10.5rem] sm:ml-auto">
          <label className={labelClass}>Sort by</label>
          <select
            value={filters.sort}
            onChange={(e) => update({ sort: e.target.value as SortOption })}
            className={selectClass}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMoreOpen((o) => !o)}
          aria-expanded={moreOpen}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ocean transition hover:text-ocean-deep"
        >
          {moreOpen ? "Fewer filters" : "More filters"}
          {moreActiveCount > 0 ? (
            <span className="rounded-full bg-ocean px-1.5 py-0.5 text-[0.65rem] font-semibold leading-none text-white">
              {moreActiveCount}
            </span>
          ) : null}
          <svg
            viewBox="0 0 20 20"
            className={`h-3.5 w-3.5 transition-transform duration-200 ${moreOpen ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="m5 8 5 5 5-5" />
          </svg>
        </button>
        {showReset && defaults ? (
          <button
            type="button"
            onClick={() => {
              onChange(defaults);
              capture("apartment_filters_reset");
            }}
            className="text-sm font-medium text-muted transition hover:text-ocean"
          >
            Reset
          </button>
        ) : null}
      </div>

      {moreOpen ? (
        <div className="mt-3 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>Property type</label>
            <select
              value={filters.propertyType}
              onChange={(e) => update({ propertyType: e.target.value as PropertyTypeFilter })}
              className={selectClass}
            >
              {PROPERTY_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Utilities</label>
            <select
              value={filters.utilities}
              onChange={(e) => update({ utilities: e.target.value as UtilitiesFilter })}
              className={selectClass}
            >
              {UTILITIES_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Lease up to (months)</label>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={24}
              placeholder="Any"
              value={filters.maxLeaseMonths ?? ""}
              onChange={(e) => update({ maxLeaseMonths: num(e.target.value) })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Deposit up to (months)</label>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              max={12}
              step={0.5}
              placeholder="Any"
              value={filters.maxDepositMonths ?? ""}
              onChange={(e) => update({ maxDepositMonths: num(e.target.value) })}
              className={inputClass}
            />
          </div>
          <label className="flex items-center gap-2 sm:col-span-2 lg:col-span-4">
            <input
              type="checkbox"
              checked={filters.furnishedOnly}
              onChange={(e) => update({ furnishedOnly: e.target.checked })}
              className="h-4 w-4 rounded border-line text-ocean focus:ring-ocean/30"
            />
            <span className="text-sm font-medium text-charcoal">Furnished only</span>
          </label>
        </div>
      ) : null}
    </div>
  );
}

type SidebarProps = {
  /** Areas to choose from, with how many listings each has. */
  areaOptions?: { id: string; name: string; count: number }[];
  filters: AreaListFilters;
  onChange: (f: AreaListFilters) => void;
  defaults: AreaListFilters;
  currencyLabel?: string;
};

function track(next: AreaListFilters, patch: Partial<AreaListFilters>) {
  capture("apartment_filters_changed", {
    unit_type: next.unitType,
    property_type: next.propertyType,
    min_price: next.minPrice,
    max_price: next.maxPrice,
    furnished_only: next.furnishedOnly,
    max_lease_months: next.maxLeaseMonths,
    max_deposit_months: next.maxDepositMonths,
    utilities: next.utilities,
    sort: next.sort,
    changed: Object.keys(patch).join(","),
  });
}

/** Sort dropdown, placed above the results next to the count. */
export function SortSelect({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (v: SortOption) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      <span className="whitespace-nowrap">Sort by</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        className={`${selectClass} !w-auto`}
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function RadioList<T extends string>({
  name,
  options,
  value,
  onSelect,
}: {
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onSelect: (v: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      {options.map((o) => (
        <label key={o.value} className="flex cursor-pointer items-center gap-2.5 text-sm text-charcoal">
          <input
            type="radio"
            name={name}
            checked={value === o.value}
            onChange={() => onSelect(o.value)}
            className="h-4 w-4 border-line text-ocean focus:ring-ocean/30"
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

/** Booking-style vertical filter panel for the left column. */
export function FilterSidebar({ filters, onChange, defaults, currencyLabel = "USD", areaOptions = [] }: SidebarProps) {
  const update = (patch: Partial<AreaListFilters>) => {
    const next = { ...filters, ...patch };
    onChange(next);
    track(next, patch);
  };
  const num = (v: string) => (v ? Number(v) : null);
  const showReset = areaListFiltersAreActive(filters, defaults);
  const group = "border-t border-line pt-4";
  const heading = "mb-2.5 text-sm font-semibold text-charcoal";

  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(42,42,40,0.03)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-charcoal">Filters</h2>
        {showReset ? (
          <button
            type="button"
            onClick={() => {
              onChange(defaults);
              capture("apartment_filters_reset");
            }}
            className="text-sm font-medium text-ocean transition hover:text-ocean-deep"
          >
            Reset
          </button>
        ) : null}
      </div>

      <div className="space-y-5">
        {areaOptions.length > 0 ? (
          <div>
            <p className={heading}>Area</p>
            <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
              {[{ id: "all", name: "All areas", count: areaOptions.reduce((n, a) => n + a.count, 0) }, ...areaOptions].map((o) => (
                <label key={o.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-charcoal">
                  <input
                    type="radio"
                    name="area"
                    checked={filters.areaId === o.id}
                    onChange={() => update({ areaId: o.id })}
                    className="h-4 w-4 shrink-0 border-line text-ocean focus:ring-ocean/30"
                  />
                  <span className="min-w-0 flex-1 truncate">{o.name}</span>
                  <span className="text-xs text-muted">{o.count}</span>
                </label>
              ))}
            </div>
          </div>
        ) : null}

        <div className={areaOptions.length > 0 ? group : undefined}>
          <p className={heading}>Bedrooms</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Bedrooms">
            {UNIT_OPTIONS.map((o) => {
              const active = filters.unitType === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ unitType: o.value })}
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? "border-ocean bg-ocean text-white"
                      : "border-line bg-white text-charcoal hover:border-ocean/50"
                  }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className={group}>
          <p className={heading}>Monthly budget ({currencyLabel})</p>
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={50}
              placeholder="Min"
              aria-label={`Min ${currencyLabel}`}
              value={filters.minPrice ?? ""}
              onChange={(e) => update({ minPrice: num(e.target.value) })}
              className={inputClass}
            />
            <span className="text-muted" aria-hidden>
              –
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={50}
              placeholder="Max"
              aria-label={`Max ${currencyLabel}`}
              value={filters.maxPrice ?? ""}
              onChange={(e) => update({ maxPrice: num(e.target.value) })}
              className={inputClass}
            />
          </div>
        </div>

        <div className={group}>
          <p className={heading}>Property type</p>
          <RadioList
            name="property-type"
            options={PROPERTY_TYPE_OPTIONS}
            value={filters.propertyType}
            onSelect={(v) => update({ propertyType: v })}
          />
        </div>

        <div className={group}>
          <p className={heading}>Popular</p>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={filters.furnishedOnly}
              onChange={(e) => update({ furnishedOnly: e.target.checked })}
              className="h-4 w-4 rounded border-line text-ocean focus:ring-ocean/30"
            />
            Furnished only
          </label>
        </div>

        <div className={group}>
          <p className={heading}>Utilities</p>
          <RadioList
            name="utilities"
            options={UTILITIES_OPTIONS}
            value={filters.utilities}
            onSelect={(v) => update({ utilities: v })}
          />
        </div>

        <div className={group}>
          <p className={heading}>Lease up to (months)</p>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={24}
            placeholder="Any"
            value={filters.maxLeaseMonths ?? ""}
            onChange={(e) => update({ maxLeaseMonths: num(e.target.value) })}
            className={inputClass}
          />
        </div>

        <div className={group}>
          <p className={heading}>Deposit up to (months)</p>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            max={12}
            step={0.5}
            placeholder="Any"
            value={filters.maxDepositMonths ?? ""}
            onChange={(e) => update({ maxDepositMonths: num(e.target.value) })}
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}
