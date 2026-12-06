"use client";

import { usePick } from "@/components/useLang";
import { useMemo, useState } from "react";
import type { CoworkingSpace } from "types";
import { CoworkingCard } from "@/app/components/guide/RegistryCards";
import {
  COWORKING_FEATURE_ALLOWLIST,
  COWORKING_PRICE_OPTIONS,
  DEFAULT_COWORKING_FILTERS,
  PASS_TYPE_OPTIONS,
  collectAreaOptions,
  collectFeatureOptions,
  coworkingFiltersActive,
  featureLabel,
  filterCoworkingSpaces,
  type CoworkingFilters,
} from "@/lib/registry-filters";
import { viLabel } from "@/lib/registry-filters";
import { capture } from "@/lib/analytics";
import { FilterPanel, PillToggle, SelectField } from "@/app/components/guide/RegistryFilterUI";

export function CoworkingRegistry({
  spaces,
  areaHrefById = {},
}: {
  spaces: CoworkingSpace[];
  areaHrefById?: Record<string, string>;
}) {
  const [filters, setFilters] = useState<CoworkingFilters>(DEFAULT_COWORKING_FILTERS);
  const t = usePick();

  const areaOptions = useMemo(() => collectAreaOptions(spaces), [spaces]);
  const featureOptions = useMemo(
    () => collectFeatureOptions(spaces, COWORKING_FEATURE_ALLOWLIST, 8),
    [spaces]
  );

  const filtered = useMemo(() => filterCoworkingSpaces(spaces, filters), [spaces, filters]);
  const active = coworkingFiltersActive(filters);

  const update = (patch: Partial<CoworkingFilters>) => {
    setFilters((prev) => {
      const next = { ...prev, ...patch };
      capture("coworking_filters_changed", {
        changed: Object.keys(patch).join(","),
        area_id: next.areaId,
        price_band: next.priceBand,
        pass_type: next.passType,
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
      capture("coworking_filters_changed", {
        changed: "features",
        features: next.features.join(","),
      });
      return next;
    });
  };

  const resetFilters = () => {
    setFilters(DEFAULT_COWORKING_FILTERS);
    capture("coworking_filters_reset");
  };

  return (
    <div className="mt-8">
      <FilterPanel active={active} onReset={resetFilters} shown={filtered.length} total={spaces.length}>
        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField
            id="cw-cost"
            label={t("Cost", "Chi phí")}
            value={filters.priceBand}
            onChange={(v) => update({ priceBand: v as CoworkingFilters["priceBand"] })}
          >
            {COWORKING_PRICE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {t(o.label, viLabel(o.label))}
              </option>
            ))}
          </SelectField>
          <SelectField id="cw-area" label={t("Area", "Khu vực")} value={filters.areaId} onChange={(v) => update({ areaId: v })}>
            <option value="">{t("Any area", "Mọi khu vực")}</option>
            {areaOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {t(o.label, viLabel(o.label))}
              </option>
            ))}
          </SelectField>
          <SelectField
            id="cw-pass"
            label={t("Pass type", "Loại vé")}
            value={filters.passType}
            onChange={(v) => update({ passType: v as CoworkingFilters["passType"] })}
          >
            {PASS_TYPE_OPTIONS.map((o) => (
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
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((spot) => (
            <CoworkingCard
              key={spot.id}
              spot={spot}
              areaHref={spot.area_id ? areaHrefById[spot.area_id] : null}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-line bg-white px-6 py-10">
          <p className="text-muted">
            {t("No spaces match these filters. Try a wider cost band, or", "Không có địa điểm nào khớp với bộ lọc. Hãy thử khoảng giá rộng hơn, hoặc")}{" "}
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
