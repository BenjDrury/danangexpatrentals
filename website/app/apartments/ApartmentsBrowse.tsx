"use client";

import { useMemo, useState } from "react";
import { useBrowseMemory } from "@/app/hooks/useBrowseMemory";
import type { Apartment } from "types";
import { TrackedLink } from "@/app/components/TrackedLink";
import { ApartmentCard } from "@/app/components/area/ApartmentCard";
import {
  FilterSidebar,
  SortSelect,
  createDefaultAreaListFilters,
  type AreaListFilters,
} from "@/app/components/area/FilterBar";
import { useAreaApartments } from "@/app/hooks/useAreaApartments";
import { areaDisplayName } from "@/lib/area-utils";
import type { Area } from "types";
import { capture } from "@/lib/analytics";

const DEFAULT_FILTERS: AreaListFilters = createDefaultAreaListFilters("recommended");

const PER_PAGE = 9;

type Props = {
  apartments: Apartment[];
  areas: Area[];
};

export function ApartmentsBrowse({ apartments, areas }: Props) {
  const { filters, setFilters, visible, setVisible, remember } = useBrowseMemory<AreaListFilters>(
    "apartments",
    DEFAULT_FILTERS,
    PER_PAGE
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtered = useAreaApartments(apartments, filters);
  const areaById = useMemo(
    () => new Map(areas.map((a) => [a.id, a])),
    [areas]
  );

  const pageItems = filtered.slice(0, visible);
  const remaining = filtered.length - pageItems.length;

  function onFiltersChange(next: AreaListFilters) {
    setFilters(next);
    setVisible(PER_PAGE);
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
    setVisible(PER_PAGE);
    capture("apartment_filters_reset", { source: "apartments_empty_state" });
  }

  const sidebar =
    apartments.length > 0 ? (
      <FilterSidebar
        filters={filters}
        onChange={onFiltersChange}
        defaults={DEFAULT_FILTERS}
        currencyLabel="USD"
      />
    ) : null;

  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      {sidebar ? (
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className="mb-4 flex w-full items-center justify-between rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-charcoal lg:hidden"
          >
            Filters
            <span className="text-ocean">{filtersOpen ? "Hide" : "Show"}</span>
          </button>
          <div className={`${filtersOpen ? "block" : "hidden"} mb-6 lg:mb-0 lg:block`}>{sidebar}</div>
        </aside>
      ) : null}

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {apartments.length === 0
              ? "New homes are added carefully — request a match while we expand the list."
              : filtered.length === apartments.length
                ? `${filtered.length} verified listing${filtered.length === 1 ? "" : "s"}`
                : `${filtered.length} of ${apartments.length} listing${apartments.length === 1 ? "" : "s"} match`}
          </p>
          {apartments.length > 0 ? (
            <SortSelect value={filters.sort} onChange={(sort) => onFiltersChange({ ...filters, sort })} />
          ) : null}
        </div>

      {pageItems.length > 0 ? (
        <>
          <div onClickCapture={remember} className="mt-5 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {pageItems.map((apt) => {
              const area = areaById.get(apt.area_id);
              const areaName = area ? areaDisplayName(area) : "Da Nang";
              const contactHref = `/contact?${new URLSearchParams({
                areaId: apt.area_id,
                preferred_area: areaName,
                apartmentId: apt.id,
              }).toString()}`;
              return (
                <ApartmentCard
                  key={apt.id}
                  apartment={apt}
                  areaName={areaName}
                  contactHref={contactHref}
                />
              );
            })}
          </div>
          {remaining > 0 && (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setVisible((v) => v + PER_PAGE);
                  capture("apartments_show_more_clicked", { shown: pageItems.length });
                }}
                className="rounded-xl border border-line bg-white px-6 py-3 text-sm font-semibold text-charcoal transition hover:border-ocean/50 hover:text-ocean"
              >
                Show {Math.min(PER_PAGE, remaining)} more
                <span className="ml-1.5 font-normal text-muted">({remaining} left)</span>
              </button>
            </div>
          )}
        </>
      ) : apartments.length > 0 ? (
        <div className="mt-12 rounded-2xl border border-line bg-foam/60 px-6 py-14 text-center">
          <p className="mx-auto max-w-lg text-lg text-muted">
            No apartments match your filters. Try adjusting them, or ask us to
            find something.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex rounded-quieter border border-line bg-white px-6 py-3.5 text-base font-semibold text-charcoal transition hover:bg-sand"
            >
              Reset filters
            </button>
            <TrackedLink
              href="/contact"
              event="contact_cta_clicked"
              eventProps={{ source: "apartments_filters_empty" }}
              className="inline-flex rounded-quieter bg-ocean px-6 py-3.5 text-base font-semibold text-white transition hover:bg-ocean-deep"
            >
              Get matched
            </TrackedLink>
          </div>
        </div>
      ) : (
        <div className="mt-12 rounded-2xl border border-line bg-foam/60 px-6 py-14 text-center">
          <p className="mx-auto max-w-lg text-lg text-muted">
            No public listings yet. Tell us your budget and dates — we’ll send
            verified options within 24 hours.
          </p>
          <TrackedLink
            href="/contact"
            event="contact_cta_clicked"
            eventProps={{ source: "apartments_empty" }}
            className="mt-8 inline-flex rounded-quieter bg-ocean px-6 py-3.5 text-base font-semibold text-white transition hover:bg-ocean-deep"
          >
            Get matched
          </TrackedLink>
        </div>
      )}
      </div>
    </div>
  );
}
