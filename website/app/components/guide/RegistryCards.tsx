"use client";

import { usePick } from "@/components/useLang";
import Link from "@/components/Link";
import type { Activity, CoworkingSpace } from "types";
import { capture } from "@/lib/analytics";
import { categoryLabel, featureLabel, viLabel } from "@/lib/registry-filters";

function formatUsd(n: number): string {
  return `$${Math.round(n)}`;
}

const CARD =
  "group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_6px_24px_rgba(42,42,40,0.03)] transition hover:border-sand-deep hover:shadow-[0_10px_30px_rgba(42,42,40,0.07)]";

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-sand/70 px-2.5 py-1 text-xs font-medium text-muted">
      {children}
    </span>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 text-sm leading-relaxed">
      <dt className="w-16 shrink-0 pt-px text-xs font-semibold uppercase tracking-wider text-ocean/80">
        {label}
      </dt>
      <dd className="text-charcoal/80">{children}</dd>
    </div>
  );
}

function linkClass(primary: boolean) {
  return primary
    ? "rounded-full bg-ocean px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-ocean-deep"
    : "rounded-full border border-line px-3.5 py-1.5 text-sm font-medium text-charcoal transition hover:border-ocean hover:text-ocean";
}

export function CoworkingCard({
  spot,
  areaHref,
}: {
  spot: CoworkingSpace;
  areaHref?: string | null;
}) {
  const t = usePick();
  const image = spot.images?.[0];
  const hasPrice = spot.day_pass_usd != null || spot.monthly_usd != null;
  const tags = spot.tags.slice(0, 6);

  return (
    <article className={CARD}>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={spot.name}
          loading="lazy"
          className="h-44 w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-xl font-semibold leading-snug text-charcoal">
            {spot.name}
          </h2>
          {spot.neighbourhood_label && (
            <span className="mt-0.5 shrink-0 rounded-full bg-palm-soft px-2.5 py-1 text-xs font-medium text-palm">
              {spot.neighbourhood_label}
            </span>
          )}
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-muted">{spot.description}</p>

        {hasPrice && (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {spot.day_pass_usd != null && (
              <div className="rounded-xl bg-sand/50 px-3.5 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {t("Day pass", "Vé theo ngày")}
                </p>
                <p className="font-display text-lg font-semibold text-charcoal">
                  ~{formatUsd(spot.day_pass_usd)}
                </p>
              </div>
            )}
            {spot.monthly_usd != null && (
              <div className="rounded-xl bg-sand/50 px-3.5 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {t("Monthly", "Theo tháng")}
                </p>
                <p className="font-display text-lg font-semibold text-charcoal">
                  ~{formatUsd(spot.monthly_usd)}
                </p>
              </div>
            )}
          </div>
        )}
        {spot.price_note && <p className="mt-2 text-xs text-muted">{spot.price_note}</p>}

        {(spot.best_for || spot.wifi_note) && (
          <dl className="mt-4 space-y-2 border-t border-line pt-4">
            {spot.best_for && <Detail label={t("Best for", "Phù hợp")}>{spot.best_for}</Detail>}
            {spot.wifi_note && <Detail label="Wifi">{spot.wifi_note}</Detail>}
          </dl>
        )}

        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Chip key={tag}>{t(featureLabel(tag), viLabel(featureLabel(tag)))}</Chip>
            ))}
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {spot.website_url && (
            <a
              href={spot.website_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                capture("coworking_outbound_clicked", {
                  item_id: spot.id,
                  name: spot.name,
                  url: spot.website_url,
                })
              }
              className={linkClass(true)}
            >
              {t("Website ↗", "Trang web ↗")}
            </a>
          )}
          {spot.maps_url && (
            <a
              href={spot.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                capture("registry_map_clicked", { registry: "coworking", item_id: spot.id })
              }
              className={linkClass(false)}
            >
              {t("Map ↗", "Bản đồ ↗")}
            </a>
          )}
          {spot.area_id && (
            <Link
              href={areaHref ?? `/areas/${spot.area_id}`}
              onClick={() =>
                capture("registry_area_guide_clicked", {
                  registry: "coworking",
                  item_id: spot.id,
                  area_id: spot.area_id,
                })
              }
              className={linkClass(false)}
            >
              {t("Area guide →", "Cẩm nang khu vực →")}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function ActivityCard({
  activity,
  areaHref,
  showCategory = true,
}: {
  activity: Activity;
  areaHref?: string | null;
  showCategory?: boolean;
}) {
  const t = usePick();
  const image = activity.images?.[0];
  const bookHref = activity.booking_url || activity.website_url;
  const tags = activity.tags.slice(0, 5);
  const meta = [activity.duration_note, activity.price_note].filter(Boolean);

  return (
    <article className={CARD}>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={activity.name}
          loading="lazy"
          className="h-40 w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {showCategory && (
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ocean">
                {t(categoryLabel(activity.category), viLabel(categoryLabel(activity.category)))}
              </p>
            )}
            <h3 className="font-display text-lg font-semibold leading-snug text-charcoal">
              {activity.name}
            </h3>
            {activity.neighbourhood_label && (
              <p className="mt-0.5 text-xs text-muted">{activity.neighbourhood_label}</p>
            )}
          </div>
          {activity.typical_price_usd != null && (
            <span className="shrink-0 rounded-full bg-palm-soft px-3 py-1 text-sm font-semibold text-palm">
              {activity.typical_price_usd === 0 ? t("Free", "Miễn phí") : `~${formatUsd(activity.typical_price_usd)}`}
            </span>
          )}
        </div>

        <p className="mt-2.5 line-clamp-4 text-sm leading-relaxed text-muted">
          {activity.description}
        </p>

        {meta.length > 0 && (
          <p className="mt-3 text-xs text-charcoal/70">{meta.join(" · ")}</p>
        )}

        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Chip key={tag}>{t(featureLabel(tag), viLabel(featureLabel(tag)))}</Chip>
            ))}
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          {bookHref && (
            <a
              href={bookHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                capture("activity_outbound_clicked", {
                  item_id: activity.id,
                  name: activity.name,
                  kind: activity.booking_url ? "booking" : "website",
                })
              }
              className={linkClass(true)}
            >
              {activity.booking_url ? t("Book / info ↗", "Đặt chỗ / thông tin ↗") : t("Website ↗", "Trang web ↗")}
            </a>
          )}
          {activity.maps_url && (
            <a
              href={activity.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                capture("registry_map_clicked", { registry: "activities", item_id: activity.id })
              }
              className={linkClass(false)}
            >
              {t("Map ↗", "Bản đồ ↗")}
            </a>
          )}
          {activity.area_id && (
            <Link
              href={areaHref ?? `/areas/${activity.area_id}`}
              onClick={() =>
                capture("registry_area_guide_clicked", {
                  registry: "activities",
                  item_id: activity.id,
                  area_id: activity.area_id,
                })
              }
              className={linkClass(false)}
            >
              {t("Area guide →", "Cẩm nang khu vực →")}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
