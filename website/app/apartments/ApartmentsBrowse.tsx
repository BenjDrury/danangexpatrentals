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
import { apartmentPath, areaDisplayName } from "@/lib/area-utils";
import { AreaMapClient } from "@/app/components/area/AreaMapClient";
import type { Area } from "types";
import { capture } from "@/lib/analytics";
import { T } from "@/components/T";

const DEFAULT_FILTERS: AreaListFilters = createDefaultAreaListFilters("recommended");

const PER_PAGE = 9;

/** One stable colour per area, same palette as the area pages. */
const AREA_COLORS = ["#2f6f7e", "#c0663f", "#3f6b55", "#7a5c8c", "#c9962f", "#4f6b8c", "#b5566f", "#6b8e3d", "#8c6a4f", "#3d8f8a"];
const DA_NANG = { lat: 16.0544, lng: 108.2022 };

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
  const [view, setView] = useState<"list" | "map">("list");
  const filtered = useAreaApartments(apartments, filters);
  const areaById = useMemo(
    () => new Map(areas.map((a) => [a.id, a])),
    [areas]
  );

  const areaOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of apartments) counts.set(a.area_id, (counts.get(a.area_id) ?? 0) + 1);
    return areas
      .filter((a) => counts.has(a.id))
      .map((a) => ({ id: a.id, name: areaDisplayName(a), count: counts.get(a.id) ?? 0 }))
      .sort((x, y) => y.count - x.count);
  }, [apartments, areas]);

  const outlines = useMemo(() => {
    const sorted = [...areas].sort((a, b) => a.id.localeCompare(b.id));
    return sorted
      .filter((a) => a.boundary_geojson)
      .map((a) => ({
        id: a.id,
        name: a.name,
        color: AREA_COLORS[sorted.findIndex((x) => x.id === a.id) % AREA_COLORS.length],
        geometry: a.boundary_geojson,
      }));
  }, [areas]);

  const pins = useMemo(
    () =>
      filtered
        .filter((a) => a.lat != null && a.lng != null && a.location_precision)
        .map((a) => ({
          id: a.id,
          title: a.title,
          lat: a.lat as number,
          lng: a.lng as number,
          precision: a.location_precision as "building" | "street" | "area",
          priceLabel: a.price_display || (a.price_usd ? `~$${a.price_usd}/month` : "Price on request"),
          priceShort: a.price_usd ? `$${a.price_usd.toLocaleString("en-US")}` : "Ask",
          bedrooms: a.bedrooms ?? null,
          sizeSqm: a.size_sqm ?? null,
          propertyType: a.property_type ?? null,
          image: a.main_image || null,
          href: apartmentPath(a),
        })),
    [filtered]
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
        areaOptions={areaOptions}
      />
    ) : null;

  const mapButton = (
    <button
      type="button"
      onClick={() => {
        setView("map");
        capture("apartments_map_opened", { listings: pins.length });
      }}
      className="inline-flex items-center gap-2 rounded-xl bg-ocean px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-ocean-deep"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M9 4 3 6.5v13L9 17l6 3 6-2.5v-13L15 7 9 4Z" />
        <path d="M9 4v13M15 7v13" />
      </svg>
      <T en="Check on map" vi="Xem trên bản đồ" />
    </button>
  );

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
            <T en="Filters" vi="Bộ lọc" />
            <span className="text-ocean">
              {filtersOpen ? <T en="Hide" vi="Ẩn" /> : <T en="Show" vi="Hiện" />}
            </span>
          </button>
          <div className={`${filtersOpen ? "block" : "hidden"} mb-6 lg:mb-0 lg:block`}>{sidebar}</div>
        </aside>
      ) : null}

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {apartments.length === 0 ? (
              <T
                en="New homes are added carefully — request a match while we expand the list."
                vi="Chúng tôi thêm nhà rất cẩn thận — hãy gửi yêu cầu để được gợi ý trong lúc danh sách mở rộng."
              />
            ) : filtered.length === apartments.length ? (
              <T
                en={`${filtered.length} verified listing${filtered.length === 1 ? "" : "s"}`}
                vi={`${filtered.length} căn đã xác minh`}
              />
            ) : (
              <T
                en={`${filtered.length} of ${apartments.length} listing${apartments.length === 1 ? "" : "s"} match`}
                vi={`${filtered.length}/${apartments.length} căn phù hợp`}
              />
            )}
          </p>
          {apartments.length > 0 ? (
            <div className="flex flex-wrap items-center gap-3">
              {view === "map" ? (
                <button
                  type="button"
                  onClick={() => setView("list")}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold text-charcoal transition hover:border-ocean/50 hover:text-ocean"
                >
                  <T en="← Back to list" vi="← Quay lại danh sách" />
                </button>
              ) : (
                mapButton
              )}
              {view === "list" ? (
                <SortSelect value={filters.sort} onChange={(sort) => onFiltersChange({ ...filters, sort })} />
              ) : null}
            </div>
          ) : null}
        </div>

        {view === "map" ? (
          <div className="mt-5">
            <div className="relative z-0 isolate h-[70vh] min-h-[420px] w-full overflow-hidden rounded-2xl bg-sand">
              <AreaMapClient
                lat={DA_NANG.lat}
                lng={DA_NANG.lng}
                title="Da Nang"
                pins={pins}
                neighbours={outlines}
                overview
                className="h-full w-full"
              />
            </div>
            <p className="mt-3 text-xs text-muted">
              <T
                en={`${pins.length} of ${filtered.length} listing${filtered.length === 1 ? "" : "s"} shown on the map. Dashed circles are approximate locations (right street or area, not the exact address). Filters on the left apply here too.`}
                vi={`Hiển thị ${pins.length}/${filtered.length} căn trên bản đồ. Vòng tròn nét đứt là vị trí gần đúng (đúng tuyến đường hoặc khu vực, không phải địa chỉ chính xác). Bộ lọc bên trái cũng áp dụng ở đây.`}
              />
            </p>
          </div>
        ) : null}

      {view === "map" ? null : pageItems.length > 0 ? (
        <>
          <div onClickCapture={remember} className="mt-5 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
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
                <T en={`Show ${Math.min(PER_PAGE, remaining)} more`} vi={`Xem thêm ${Math.min(PER_PAGE, remaining)} căn`} />
                <span className="ml-1.5 font-normal text-muted">
                  <T en={`(${remaining} left)`} vi={`(còn ${remaining})`} />
                </span>
              </button>
            </div>
          )}
        </>
      ) : apartments.length > 0 ? (
        <div className="mt-12 rounded-2xl border border-line bg-foam/60 px-6 py-14 text-center">
          <p className="mx-auto max-w-lg text-lg text-muted">
            <T
              en="No apartments match your filters. Try adjusting them, or ask us to find something."
              vi="Không có căn hộ nào phù hợp với bộ lọc. Hãy thử điều chỉnh, hoặc nhờ chúng tôi tìm giúp."
            />
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex rounded-quieter border border-line bg-white px-6 py-3.5 text-base font-semibold text-charcoal transition hover:bg-sand"
            >
              <T en="Reset filters" vi="Đặt lại bộ lọc" />
            </button>
            <TrackedLink
              href="/contact"
              event="contact_cta_clicked"
              eventProps={{ source: "apartments_filters_empty" }}
              className="inline-flex rounded-quieter bg-ocean px-6 py-3.5 text-base font-semibold text-white transition hover:bg-ocean-deep"
            >
              <T en="Get matched" vi="Nhận gợi ý phù hợp" />
            </TrackedLink>
          </div>
        </div>
      ) : (
        <div className="mt-12 rounded-2xl border border-line bg-foam/60 px-6 py-14 text-center">
          <p className="mx-auto max-w-lg text-lg text-muted">
            <T
              en="No public listings yet. Tell us your budget and dates — we’ll send verified options within 24 hours."
              vi="Chưa có tin đăng công khai. Hãy cho chúng tôi biết ngân sách và thời gian — chúng tôi sẽ gửi các lựa chọn đã xác minh trong 24 giờ."
            />
          </p>
          <TrackedLink
            href="/contact"
            event="contact_cta_clicked"
            eventProps={{ source: "apartments_empty" }}
            className="mt-8 inline-flex rounded-quieter bg-ocean px-6 py-3.5 text-base font-semibold text-white transition hover:bg-ocean-deep"
          >
            <T en="Get matched" vi="Nhận gợi ý phù hợp" />
          </TrackedLink>
        </div>
      )}
      </div>
    </div>
  );
}
