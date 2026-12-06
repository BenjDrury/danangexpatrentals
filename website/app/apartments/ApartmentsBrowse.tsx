"use client";

import { useMemo, useState } from "react";
import type { Apartment } from "types";
import { TrackedLink } from "@/app/components/TrackedLink";
import { ApartmentCard } from "@/app/components/area/ApartmentCard";
import {
  FilterBar,
  createDefaultAreaListFilters,
  type AreaListFilters,
} from "@/app/components/area/FilterBar";
import { useAreaApartments } from "@/app/hooks/useAreaApartments";
import { areaDisplayName } from "@/lib/area-utils";
import type { Area } from "types";
import { capture } from "@/lib/analytics";

const DEFAULT_FILTERS: AreaListFilters = createDefaultAreaListFilters("newest");

const PER_PAGE = 9;

type Props = {
  apartments: Apartment[];
  areas: Area[];
};

export function ApartmentsBrowse({ apartments, areas }: Props) {
  const [filters, setFilters] = useState<AreaListFilters>(DEFAULT_FILTERS);
  const [visible, setVisible] = useState(PER_PAGE);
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

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-charcoal">
            Available now
          </h2>
          <p className="mt-2 text-muted">
            {apartments.length === 0
              ? "New homes are added carefully — request a match while we expand the list."
              : filtered.length === apartments.length
                ? `${filtered.length} verified listing${filtered.length === 1 ? "" : "s"}`
                : `${filtered.length} of ${apartments.length} listing${apartments.length === 1 ? "" : "s"} match`}
          </p>
        </div>
      </div>

      {apartments.length > 0 ? (
        <div className="mt-8">
          <FilterBar
            filters={filters}
            onChange={onFiltersChange}
            defaults={DEFAULT_FILTERS}
            currencyLabel="USD"
          />
        </div>
      ) : null}

      {pageItems.length > 0 ? (
        <>
          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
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
    </>
  );
}
