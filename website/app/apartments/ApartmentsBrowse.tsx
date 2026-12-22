"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { useBrowseMemory } from "@/app/hooks/useBrowseMemory";
import type { Apartment } from "types";
import { TrackedLink } from "@/app/components/TrackedLink";
import { ApartmentCard } from "@/app/components/area/ApartmentCard";
import { UnverifiedDivider, startsUnverified } from "@/app/components/area/UnverifiedDivider";
import {
  FilterSidebar,
  SortSelect,
  createDefaultAreaListFilters,
  type AreaListFilters,
} from "@/app/components/area/FilterBar";
import { browseQueryToParams } from "@/lib/apartment-search-params";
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
  /** First page for the default filters, rendered on the server. */
  initial: { apartments: Apartment[]; total: number };
  /** Public listings per area id (counts service). */
  counts: Record<string, number>;
  areas: Area[];
};

function toQueryString(f: AreaListFilters): string {
  const { sort, ...rest } = f;
  return browseQueryToParams({ ...rest, sort }).toString();
}

const INITIAL_KEY = toQueryString(DEFAULT_FILTERS);

type Loaded = { key: string; items: Apartment[]; total: number };

export function ApartmentsBrowse({ initial, counts, areas }: Props) {
  const { filters, setFilters, visible, setVisible, remember } = useBrowseMemory<AreaListFilters>(
    "apartments",
    DEFAULT_FILTERS,
    PER_PAGE
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState<"list" | "map">("list");
  const queryString = toQueryString(filters);
  const [loaded, setLoaded] = useState<Loaded>({ key: INITIAL_KEY, items: initial.apartments, total: initial.total });
  const [loading, setLoading] = useState(false);
  const [pinData, setPinData] = useState<{ key: string; items: Apartment[] } | null>(null);
  const allTotal = useMemo(() => Object.values(counts).reduce((a, b) => a + b, 0), [counts]);

  // Listings come from the server one page at a time: refetch when filters change, top up when "show more" grows.
  useEffect(() => {
    const fresh = loaded.key !== queryString;
    const have = fresh ? 0 : loaded.items.length;
    const want = fresh ? visible : Math.min(visible, loaded.total);
    if (have >= want) return;
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams(queryString);
    params.set("offset", String(have));
    params.set("limit", String(want - have));
    fetch(`/api/apartments/search?${params}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((page: { apartments: Apartment[]; total: number }) => {
        if (cancelled) return;
        setLoaded((prev) =>
          fresh || prev.key !== queryString
            ? { key: queryString, items: page.apartments, total: page.total }
            : { key: queryString, items: [...prev.items, ...page.apartments], total: page.total },
        );
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString, visible, loaded.key, loaded.total]);

  // Map pins: every matching listing with a location, fetched only when the map is open.
  useEffect(() => {
    if (view !== "map" || pinData?.key === queryString) return;
    let cancelled = false;
    const params = new URLSearchParams(queryString);
    params.set("pins", "1");
    fetch(`/api/apartments/search?${params}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((res: { apartments: Apartment[] }) => {
        if (!cancelled) setPinData({ key: queryString, items: res.apartments });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [view, queryString, pinData?.key]);

  const isCurrent = loaded.key === queryString;
  const total = isCurrent ? loaded.total : null;
  const areaById = useMemo(
    () => new Map(areas.map((a) => [a.id, a])),
    [areas]
  );

  const areaOptions = useMemo(
    () =>
      areas
        .filter((a) => (counts[a.id] ?? 0) > 0)
        .map((a) => ({ id: a.id, name: areaDisplayName(a), count: counts[a.id] ?? 0 }))
        .sort((x, y) => y.count - x.count),
    [counts, areas],
  );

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
      (pinData?.key === queryString ? pinData.items : [])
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
    [pinData, queryString]
  );

  const pageItems = isCurrent ? loaded.items.slice(0, visible) : loaded.items;
  const remaining = total == null ? 0 : Math.max(0, total - pageItems.length);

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
    allTotal > 0 ? (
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
            {allTotal === 0 ? (
              <T
                en="New homes are added carefully — request a match while we expand the list."
                vi="Chúng tôi thêm nhà rất cẩn thận — hãy gửi yêu cầu để được gợi ý trong lúc danh sách mở rộng."
              />
            ) : total == null ? (
              <T en="Updating…" vi="Đang cập nhật…" />
            ) : total === allTotal ? (
              <T en={`${total} listing${total === 1 ? "" : "s"}`} vi={`${total} căn`} />
            ) : (
              <T
                en={`${total} of ${allTotal} listing${allTotal === 1 ? "" : "s"} match`}
                vi={`${total}/${allTotal} căn phù hợp`}
              />
            )}
          </p>
          {allTotal > 0 ? (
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
                en={`${pins.length} of ${total ?? pins.length} listing${(total ?? pins.length) === 1 ? "" : "s"} shown on the map. Dashed circles are approximate locations (right street or area, not the exact address). Filters on the left apply here too.`}
                vi={`Hiển thị ${pins.length}/${total ?? pins.length} căn trên bản đồ. Vòng tròn nét đứt là vị trí gần đúng (đúng tuyến đường hoặc khu vực, không phải địa chỉ chính xác). Bộ lọc bên trái cũng áp dụng ở đây.`}
              />
            </p>
          </div>
        ) : null}

      {view === "map" ? null : pageItems.length > 0 ? (
        <>
          <div
            onClickCapture={remember}
            aria-busy={loading}
            className={`${loading && !isCurrent ? "opacity-50" : ""} transition-opacity mt-5 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3`}
          >
            {pageItems.map((apt, i) => {
              const area = areaById.get(apt.area_id);
              const areaName = area ? areaDisplayName(area) : "Da Nang";
              const contactHref = `/contact?${new URLSearchParams({
                areaId: apt.area_id,
                preferred_area: areaName,
                apartmentId: apt.id,
              }).toString()}`;
              return (
                <Fragment key={apt.id}>
                  {startsUnverified(pageItems, i) ? <UnverifiedDivider /> : null}
                  <ApartmentCard apartment={apt} areaName={areaName} contactHref={contactHref} />
                </Fragment>
              );
            })}
          </div>
          {remaining > 0 && isCurrent && (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                disabled={loading}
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
      ) : allTotal > 0 && isCurrent ? (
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
      ) : allTotal > 0 ? null : (
        <div className="mt-12 rounded-2xl border border-line bg-foam/60 px-6 py-14 text-center">
          <p className="mx-auto max-w-lg text-lg text-muted">
            <T
              en="No public listings yet. Tell us your budget and dates — we’ll send matching options within 24 hours."
              vi="Chưa có tin đăng công khai. Hãy cho chúng tôi biết ngân sách và thời gian — chúng tôi sẽ gửi các lựa chọn phù hợp trong 24 giờ."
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
