"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Saved<F> = { filters: F; visible: number; scrollY: number };

/**
 * Filters, "show more" count and scroll position for a listing browser.
 * They are written to sessionStorage when the visitor opens a listing and restored once when they
 * come back, so Back lands exactly where they left. A fresh visit starts from the defaults.
 */
export function useBrowseMemory<F extends object>(key: string, defaults: F, perPage: number) {
  const storageKey = `browse:${key}`;
  const [filters, setFilters] = useState<F>(defaults);
  const [visible, setVisible] = useState(perPage);
  const pendingScroll = useRef<number | null>(null);

  useIsoLayoutEffect(() => {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (!raw) return;
      sessionStorage.removeItem(storageKey); // only for the return trip
      const saved = JSON.parse(raw) as Saved<F>;
      setFilters({ ...defaults, ...saved.filters });
      setVisible(Math.max(perPage, saved.visible));
      pendingScroll.current = saved.scrollY;
    } catch {
      /* storage unavailable: start fresh */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  // After the restored list has rendered, jump back to where the visitor was.
  useEffect(() => {
    if (pendingScroll.current == null) return;
    const y = pendingScroll.current;
    pendingScroll.current = null;
    requestAnimationFrame(() => window.scrollTo(0, y));
  }, [filters, visible]);

  const remember = useCallback(() => {
    try {
      const saved: Saved<F> = { filters, visible, scrollY: window.scrollY };
      sessionStorage.setItem(storageKey, JSON.stringify(saved));
    } catch {
      /* ignore */
    }
  }, [filters, visible, storageKey]);

  return { filters, setFilters, visible, setVisible, remember };
}
