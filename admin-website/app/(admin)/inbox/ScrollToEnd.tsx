"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A scroll area that opens on its newest message (the bottom) and re-sticks when the thread changes. */
export function ScrollToEnd({ children, watch, className }: { children: ReactNode; watch: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [watch]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
