"use client";

import { usePick } from "@/components/useLang";
import { useMemo, useState } from "react";
import type { Activity } from "types";
import { ActivityCard } from "@/app/components/guide/RegistryCards";
import {
  ACTIVITY_FEATURE_ALLOWLIST,
  ACTIVITY_PRICE_OPTIONS,
  DEFAULT_ACTIVITY_FILTERS,
  activityFiltersActive,
  categoryLabel,
  collectAreaOptions,
  collectCategoryOptions,
  collectFeatureOptions,
  featureLabel,
  filterActivities,
  type ActivityFilters,
} from "@/lib/registry-filters";
import { viLabel } from "@/lib/registry-filters";
import { capture } from "@/lib/analytics";
import { FilterPanel, PillToggle, SelectField } from "@/app/components/guide/RegistryFilterUI";

export function ActivitiesRegistry({
  activities,
  areaHrefById = {},
}: {
  activities: Activity[];
  areaHrefById?: Record<string, string>;
}) {
  const [filters, setFilters] = useState<ActivityFilters>(DEFAULT_ACTIVITY_FILTERS);
  const t = usePick();

  const areaOptions = useMemo(() => collectAreaOptions(activities), [activities]);
  const categoryOptions = useMemo(() => collectCategoryOptions(activities), [activities]);
  const featureOptions = useMemo(
    () => collectFeatureOptions(activities, ACTIVITY_FEATURE_ALLOWLIST, 8),
    [activities]
  );

  const filtered = useMemo(() => filterActivities(activities, filters), [activities, filters]);
  const active = activityFiltersActive(filters);

  const categoryCounts = useMemo(() => {
    const base = filterActivities(activities, { ...filters, category: "" });
    const counts: Record<string, number> = {};
    for (const a of base) counts[a.category || "general"] = (counts[a.category || "general"] ?? 0) + 1;
    return { counts, total: base.length };
  }, [activities, filters]);

  const byCategory = useMemo(() => {
    const groups = filtered.reduce<Record<string, Activity[]>>((acc, a) => {
      const key = a.category || "general";
      (acc[key] ??= []).push(a);
      return acc;
    }, {});
    const cats = Object.keys(groups).sort();
    return { groups, cats };
  }, [filtered]);

  const update = (patch: Partial<ActivityFilters>) => {
    setFilters((prev) => {
      const next = { ...prev, ...patch };
      capture("activity_filters_changed", {
        changed: Object.keys(patch).join(","),
        category: next.category,
        area_id: next.areaId,
        price_band: next.priceBand,
      });
      return next;
    });
  };

  const toggleFeature = (tag: string) => {
    setFilters((prev) => {
      const next = {
        ...prev,
        features: prev.features.includes(tag)
          ? prev.features.filter((t) => t !== tag)
          : [...prev.features, tag],
      };
      capture("activity_filters_changed", {
        changed: "features",
        features: next.features.join(","),
      });
      return next;
    });
  };

  const resetFilters = () => {
    setFilters(DEFAULT_ACTIVITY_FILTERS);
    capture("activity_filters_reset");
  };

  return (
    <div className="mt-8">
      <FilterPanel active={active} onReset={resetFilters} shown={filtered.length} total={activities.length}>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t("Category", "Danh mục")}</p>
          <div className="flex flex-wrap gap-2">
            <PillToggle active={filters.category === ""} onClick={() => update({ category: "" })} count={categoryCounts.total}>
              {t("All", "Tất cả")}
            </PillToggle>
            {categoryOptions.map((o) => (
              <PillToggle
                key={o.value}
                active={filters.category === o.value}
                onClick={() => update({ category: filters.category === o.value ? "" : o.value })}
                count={categoryCounts.counts[o.value] ?? 0}
              >
                {t(o.label, viLabel(o.label))}
              </PillToggle>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <SelectField
            id="act-cost"
            label={t("Cost", "Chi phí")}
            value={filters.priceBand}
            onChange={(v) => update({ priceBand: v as ActivityFilters["priceBand"] })}
          >
            {ACTIVITY_PRICE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {t(o.label, viLabel(o.label))}
              </option>
            ))}
          </SelectField>
          <SelectField id="act-area" label={t("Area", "Khu vực")} value={filters.areaId} onChange={(v) => update({ areaId: v })}>
            <option value="">{t("Any area", "Mọi khu vực")}</option>
            {areaOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {t(o.label, viLabel(o.label))}
              </option>
            ))}
          </SelectField>
        </div>

        {featureOptions.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t("Features", "Tiện ích")}</p>
            <div className="flex flex-wrap gap-2">
              {featureOptions.map((tag) => (
                <PillToggle key={tag} active={filters.features.includes(tag)} onClick={() => toggleFeature(tag)}>
                  {t(featureLabel(tag), viLabel(featureLabel(tag)))}
                </PillToggle>
              ))}
            </div>
          </div>
        )}
      </FilterPanel>

      {filtered.length > 0 ? (
        <div className="mt-10 space-y-12">
          {byCategory.cats.map((cat) => (
            <section key={cat}>
              <div className="flex items-baseline gap-3 border-b border-line pb-3">
                <h2 className="font-display text-2xl font-semibold text-charcoal">{t(categoryLabel(cat), viLabel(categoryLabel(cat)))}</h2>
                <span className="text-sm text-muted">{byCategory.groups[cat].length}</span>
              </div>
              <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {byCategory.groups[cat].map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    showCategory={false}
                    areaHref={activity.area_id ? areaHrefById[activity.area_id] : null}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-line bg-white px-6 py-10">
          <p className="text-muted">
            {t("No activities match these filters. Try a wider cost band or category, or", "Không có hoạt động nào khớp với bộ lọc. Hãy thử khoảng giá hoặc danh mục rộng hơn, hoặc")}{" "}
            <button type="button" onClick={resetFilters} className="font-medium text-ocean transition hover:text-ocean-deep">
              {t("reset filters", "đặt lại bộ lọc")}
            </button>
            .
          </p>
        </div>
      )}
    </div>
  );
}
