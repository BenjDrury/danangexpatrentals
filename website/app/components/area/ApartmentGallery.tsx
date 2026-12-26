"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { usePick } from "@/components/useLang";
import { capture } from "@/lib/analytics";

const GRID_LIMIT = 7;

type Props = {
  title: string;
  images: string[];
  apartmentId: string;
  areaId?: string;
  /** Stays visible under the photos in the full-screen viewer, which covers the rest of the page. */
  action?: ReactNode;
};

export function ApartmentGallery({
  title,
  images,
  apartmentId,
  areaId,
  action,
}: Props) {
  const gallery = images.filter((url): url is string => Boolean(url?.trim()));
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const t = usePick();

  useEffect(() => {
    setMounted(true);
  }, []);

  const open = useCallback(
    (index: number) => {
      setOpenIndex(index);
      capture("listing_gallery_opened", {
        apartment_id: apartmentId,
        area_id: areaId ?? null,
        image_index: index,
        image_count: gallery.length,
      });
    },
    [apartmentId, areaId, gallery.length]
  );

  const close = useCallback(() => setOpenIndex(null), []);

  const go = useCallback(
    (delta: number) => {
      setOpenIndex((i) => {
        if (i == null || gallery.length === 0) return i;
        return (i + delta + gallery.length) % gallery.length;
      });
    },
    [gallery.length]
  );

  useEffect(() => {
    if (openIndex == null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [openIndex, close, go]);

  if (gallery.length === 0) return null;

  const activeUrl = openIndex != null ? gallery[openIndex] : null;
  const gridImages = gallery.slice(0, GRID_LIMIT);
  const hiddenCount = Math.max(0, gallery.length - GRID_LIMIT);

  return (
    <>
      <div className="flex-1 space-y-4">
        <button
          type="button"
          onClick={() => open(0)}
          className="relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-2xl bg-sand text-left transition hover:opacity-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2"
          aria-label={t(`View photos of ${title}`, `Xem ảnh của ${title}`)}
        >
          <Image
            src={gallery[0]}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 60vw"
            priority
          />
          {gallery.length > 1 ? (
            <span className="absolute bottom-3 right-3 rounded-lg bg-charcoal/70 px-2.5 py-1 text-xs font-medium text-white">
              {gallery.length} {t("photos", "ảnh")}
            </span>
          ) : null}
        </button>

        {gallery.length > 1 ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {gridImages.slice(1).map((url, i) => {
              const index = i + 1;
              const isLastVisible =
                index === gridImages.length - 1 && hiddenCount > 0;
              return (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  onClick={() => open(index)}
                  className="relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-quieter bg-sand text-left transition hover:opacity-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2"
                  aria-label={t(`${title} — photo ${index + 1}`, `${title} — ảnh ${index + 1}`)}
                >
                  <Image
                    src={url}
                    alt={t(`${title} — photo ${index + 1}`, `${title} — ảnh ${index + 1}`)}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, 20vw"
                  />
                  {isLastVisible ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-charcoal/55 text-sm font-semibold text-white">
                      +{hiddenCount} {t("more", "ảnh nữa")}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {mounted &&
        openIndex != null &&
        activeUrl &&
        createPortal(
          <div
            className="fixed inset-0 z-50 h-dvh max-h-dvh overflow-hidden bg-charcoal/80 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={t("Photo viewer", "Xem ảnh")}
            onClick={close}
          >
            <button
              type="button"
              onClick={close}
              className="absolute right-3 top-3 z-30 flex size-11 items-center justify-center rounded-full border border-white/30 bg-charcoal/80 text-2xl leading-none text-white shadow-lg transition hover:bg-white/20 sm:right-5 sm:top-5"
              aria-label={t("Close photo viewer", "Đóng trình xem ảnh")}
            >
              ×
            </button>

            <div
              className="absolute inset-x-0 top-0 z-20 px-4 py-3 pr-16 text-sm font-medium text-white/90 sm:px-6 sm:pr-20"
              onClick={(e) => e.stopPropagation()}
            >
              {openIndex + 1} / {gallery.length}
            </div>

            <div
              className="absolute inset-0 flex items-center justify-center px-12 sm:px-16"
              onClick={(e) => e.stopPropagation()}
            >
              {gallery.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-white/10 px-3 py-3 text-lg text-white transition hover:bg-white/20 sm:left-4"
                    aria-label={t("Previous photo", "Ảnh trước")}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-white/10 px-3 py-3 text-lg text-white transition hover:bg-white/20 sm:right-4"
                    aria-label={t("Next photo", "Ảnh sau")}
                  >
                    ›
                  </button>
                </>
              ) : null}

              <div className="relative h-full max-h-dvh w-full max-w-5xl pb-40 pt-14">
                <div className="relative h-full w-full">
                  {/*
                    Optimised (resized, WebP, edge-cached) instead of the raw original, and the photos next to the
                    current one are loaded invisibly so moving to the next picture is instant.
                  */}
                  {gallery.map((url, i) => {
                    const distance = Math.min(
                      Math.abs(i - openIndex),
                      gallery.length - Math.abs(i - openIndex)
                    );
                    if (distance > 2) return null;
                    const current = i === openIndex;
                    return (
                      <Image
                        key={`lbimg-${url}-${i}`}
                        src={url}
                        alt={current ? t(`${title} — photo ${i + 1}`, `${title} — ảnh ${i + 1}`) : ""}
                        fill
                        sizes="(max-width: 1024px) 100vw, 1024px"
                        priority={current}
                        loading="eager"
                        aria-hidden={!current}
                        className={`object-contain transition-opacity duration-150 ${
                          current ? "opacity-100" : "pointer-events-none opacity-0"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {gallery.length > 1 ? (
              <div
                className="absolute inset-x-0 bottom-20 z-20 flex justify-center gap-2 overflow-x-auto px-4 py-4"
                onClick={(e) => e.stopPropagation()}
              >
                {gallery.map((url, i) => (
                  <button
                    key={`lb-${url}-${i}`}
                    type="button"
                    onClick={() => setOpenIndex(i)}
                    className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      i === openIndex
                        ? "ring-2 ring-white"
                        : "opacity-70 hover:opacity-100"
                    }`}
                    aria-label={t(`Go to photo ${i + 1}`, `Đến ảnh ${i + 1}`)}
                    aria-current={i === openIndex ? "true" : undefined}
                  >
                    <Image
                      src={url}
                      alt=""
                      role="presentation"
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </button>
                ))}
              </div>
            ) : null}

            {action ? (
              <div
                className="absolute inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-5"
                onClick={(e) => e.stopPropagation()}
              >
                {action}
              </div>
            ) : null}
          </div>,
          document.body
        )}
    </>
  );
}
