"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

type Phase = "idle" | "loading" | "done";

function Bar() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);

  function clear() {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }

  // Start the bar the instant an internal link is clicked — before the server answers.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      clear();
      setPhase("loading");
      // Safety net: never leave the bar hanging.
      timers.current.push(window.setTimeout(() => setPhase("idle"), 12000));
    }
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clear();
    };
  }, []);

  // Route committed → finish the bar.
  useEffect(() => {
    setPhase((p) => {
      if (p !== "loading") return p;
      return "done";
    });
    clear();
    timers.current.push(window.setTimeout(() => setPhase("idle"), 350));
  }, [pathname, search]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5"
    >
      <div
        className="h-full bg-ocean"
        style={{
          width: phase === "idle" ? "0%" : phase === "loading" ? "85%" : "100%",
          opacity: phase === "done" ? 0 : phase === "idle" ? 0 : 1,
          transition:
            phase === "loading"
              ? "width 9s cubic-bezier(0.1, 0.6, 0.2, 1)"
              : phase === "done"
                ? "width 0.2s ease-out, opacity 0.3s ease-out 0.15s"
                : "none",
        }}
      />
    </div>
  );
}

/** Thin top progress bar shown while a navigation is in flight. */
export function NavProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
