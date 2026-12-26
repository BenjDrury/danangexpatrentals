"use client";

import { useEffect, useState } from "react";
import type { Area } from "types";
import {
  DEPOSIT_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  SORT_OPTIONS,
  UNIT_OPTIONS,
  UTILITIES_OPTIONS,
  areaListFiltersAreActive,
  trackFilters,
  type AreaListFilters,
} from "@/app/components/area/FilterBar";
import { SearchIcon } from "@/app/components/SearchBox";
import { capture } from "@/lib/analytics";
import { AMENITIES, BUDGETS, STAYS, linkToBrowseQuery, type AmenityKey } from "@/lib/apartment-search-params";
import { usePick } from "@/components/useLang";

const pill = "rounded-full border text-sm font-medium transition";
const on = "border-ocean bg-ocean/10 text-ocean-deep";
const off = "border-line bg-white text-charcoal hover:border-ocean/50";

type Option = { value: string; label: string };

/** A native select drawn as a pill: phones show their own picker, and the chosen value is the label. */
function PillSelect({
  name,
  value,
  empty,
  options,
  onChange,
}: {
  name: string;
  value: string;
  /** The value that means "no filter". */
  empty: string;
  options: Option[];
  onChange: (v: string) => void;
}) {
  return (
    <span className="relative inline-flex">
      <select
        aria-label={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${pill} ${value !== empty ? on : off} max-w-[13rem] cursor-pointer appearance-none truncate py-2.5 pl-4 pr-9 focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean/40`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg viewBox="0 0 20 20" className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="m5 8 5 5 5-5" />
      </svg>
    </span>
  );
}

type Props = {
  filters: AreaListFilters;
  onChange: (f: AreaListFilters) => void;
  defaults: AreaListFilters;
  areas: Area[];
  /** Areas to choose from, with how many listings each has. */
  areaOptions: { id: string; name: string; count: number }[];
};

/** Search field and filters above the list. */
export function FilterPills({ filters, onChange, defaults, areas, areaOptions }: Props) {
  const t = usePick();
  const [text, setText] = useState(filters.q ?? "");
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => setText(filters.q ?? ""), [filters.q]);

  const update = (patch: Partial<AreaListFilters>) => {
    const next = { ...filters, ...patch };
    onChange(next);
    trackFilters(next, patch);
  };
  const num = (v: string) => (v ? Number(v) : null);
  const money = (n: number) => `$${n.toLocaleString("en-US")}`;

  /** Turns the typed text into filters; words it can't place are searched in the listing text. */
  function search() {
    const typed = text.trim();
    const { sort: _sort, ...found } = linkToBrowseQuery(new URLSearchParams({ q: typed }), areas).query;
    capture("apartments_text_search", {
      text: typed,
      understood: Object.keys(found).filter((k) => k !== "q").join(","),
      keyword: found.q ?? "",
    });
    const features = [...new Set([...filters.features, ...(found.features ?? [])])];
    onChange({ ...filters, q: undefined, ...(found as Partial<AreaListFilters>), features });
    setText(found.q ?? "");
  }

  const { minPrice: lo, maxPrice: hi } = filters;
  const budget = `${lo ?? ""}-${hi ?? ""}`;
  const budgets: Option[] = [
    { value: "-", label: t("Budget", "Ngân sách") },
    ...BUDGETS.map((n) => ({ value: `-${n}`, label: t(`Up to ${money(n)}`, `Tối đa ${money(n)}`) })),
    { value: "1000-", label: t("From $1,000", "Từ $1,000") },
  ];
  // A price from a link can sit between the usual steps, or have a lower end.
  if (!budgets.some((b) => b.value === budget)) {
    const label =
      lo != null && hi != null ? `${money(lo)} – ${money(hi)}` : hi != null ? t(`Up to ${money(hi)}`, `Tối đa ${money(hi)}`) : t(`From ${money(lo ?? 0)}`, `Từ ${money(lo ?? 0)}`);
    budgets.push({ value: budget, label });
  }

  const stay = String(filters.maxLeaseMonths ?? "");
  const stays: Option[] = [{ value: "", label: t("Stay", "Thời gian ở") }, ...STAYS.map((s) => ({ value: String(s.months), label: t(s.en, s.vi) }))];
  if (!stays.some((s) => s.value === stay)) stays.push({ value: stay, label: t(`${stay} months`, `${stay} tháng`) });

  const deposit = String(filters.maxDepositMonths ?? "");
  const deposits: Option[] = [{ value: "", label: t("Deposit", "Tiền cọc") }, ...DEPOSIT_OPTIONS.map((o) => ({ value: String(o.months), label: t(o.en, o.vi) }))];
  if (!deposits.some((d) => d.value === deposit)) deposits.push({ value: deposit, label: t(`Deposit up to ${deposit} months`, `Cọc tối đa ${deposit} tháng`) });

  const chips: { key: AmenityKey | "furnished"; label: string }[] = [
    { key: "furnished", label: t("Furnished", "Có nội thất") },
    ...AMENITIES.map((a) => ({ key: a.key, label: t(a.en, a.vi) })),
  ];
  const moreActive = filters.utilities !== "all" || filters.maxDepositMonths != null;

  return (
    <div className="border-b border-line pb-6">
      <div className="flex flex-wrap gap-2.5">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
          className="flex w-full items-center rounded-full border border-line bg-white pl-4 pr-1.5 focus-within:border-ocean focus-within:ring-2 focus-within:ring-ocean/15 sm:w-96"
        >
          <input
            type="search"
            value={text}
            maxLength={120}
            enterKeyHint="search"
            onChange={(e) => {
              setText(e.target.value);
              if (!e.target.value && filters.q) update({ q: undefined });
            }}
            aria-label={t("Search homes", "Tìm nhà")}
            placeholder={t("Street, building or “2 bedrooms with pool”", "Đường, tòa nhà hoặc “2 phòng ngủ có hồ bơi”")}
            className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-charcoal placeholder:text-muted focus:outline-none sm:text-sm"
          />
          <button type="submit" aria-label={t("Search", "Tìm kiếm")} className="rounded-full p-2 text-ocean transition hover:bg-ocean/10">
            <SearchIcon />
          </button>
        </form>
        <PillSelect
          name={t("Area", "Khu vực")}
          value={filters.areaId}
          empty="all"
          options={[{ value: "all", label: t("Area", "Khu vực") }, ...areaOptions.map((a) => ({ value: a.id, label: `${a.name} (${a.count})` }))]}
          onChange={(areaId) => update({ areaId })}
        />
        <PillSelect
          name={t("Budget", "Ngân sách")}
          value={budget}
          empty="-"
          options={budgets}
          onChange={(v) => {
            const [min, max] = v.split("-");
            update({ minPrice: num(min), maxPrice: num(max) });
          }}
        />
        <PillSelect
          name={t("Bedrooms", "Phòng ngủ")}
          value={filters.unitType}
          empty="all"
          options={UNIT_OPTIONS.map((o) => ({ value: o.value, label: o.value === "all" ? t("Bedrooms", "Phòng ngủ") : t(o.label, o.vi) }))}
          onChange={(v) => update({ unitType: v as AreaListFilters["unitType"] })}
        />
        <PillSelect name={t("Stay", "Thời gian ở")} value={stay} empty="" options={stays} onChange={(v) => update({ maxLeaseMonths: num(v) })} />
        <PillSelect
          name={t("Property type", "Loại hình")}
          value={filters.propertyType}
          empty="all"
          options={PROPERTY_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.value === "all" ? t("Property type", "Loại hình") : t(o.label, o.vi) }))}
          onChange={(v) => update({ propertyType: v as AreaListFilters["propertyType"] })}
        />
        <PillSelect
          name={t("Sort by", "Sắp xếp theo")}
          value={filters.sort}
          empty="recommended"
          options={SORT_OPTIONS.map((o) => ({ value: o.value, label: t(o.label, o.vi) }))}
          onChange={(v) => update({ sort: v as AreaListFilters["sort"] })}
        />
      </div>

      <div
        className="mt-3 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
        role="group"
        aria-label={t("Must have", "Cần có")}
      >
        {chips.map((c) => {
          const active = c.key === "furnished" ? filters.furnishedOnly : filters.features.includes(c.key);
          return (
            <button
              key={c.key}
              type="button"
              aria-pressed={active}
              onClick={() =>
                c.key === "furnished"
                  ? update({ furnishedOnly: !active })
                  : update({ features: active ? filters.features.filter((k) => k !== c.key) : [...filters.features, c.key] })
              }
              className={`${pill} ${active ? on : off} shrink-0 px-4 py-2`}
            >
              {c.label}
            </button>
          );
        })}
        <button type="button" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)} className={`${pill} ${moreActive ? on : off} shrink-0 px-4 py-2`}>
          {moreOpen ? t("Fewer filters", "Ít bộ lọc hơn") : t("More filters", "Thêm bộ lọc")}
        </button>
        {areaListFiltersAreActive(filters, defaults) ? (
          <button
            type="button"
            onClick={() => {
              onChange(defaults);
              capture("apartment_filters_reset");
            }}
            className="shrink-0 px-3 py-2 text-sm font-semibold text-ocean transition hover:text-ocean-deep"
          >
            {t("Reset", "Đặt lại")}
          </button>
        ) : null}
      </div>

      {moreOpen ? (
        <div className="mt-3 flex flex-wrap gap-2.5">
          <PillSelect
            name={t("Utilities", "Điện nước, tiện ích")}
            value={filters.utilities}
            empty="all"
            options={UTILITIES_OPTIONS.map((o) => ({ value: o.value, label: o.value === "all" ? t("Utilities", "Điện nước, tiện ích") : t(o.label, o.vi) }))}
            onChange={(v) => update({ utilities: v as AreaListFilters["utilities"] })}
          />
          <PillSelect name={t("Deposit", "Tiền cọc")} value={deposit} empty="" options={deposits} onChange={(v) => update({ maxDepositMonths: num(v) })} />
        </div>
      ) : null}
    </div>
  );
}
