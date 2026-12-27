/** Counts a listing as seen once per visit, when half its photo is on screen. Sent in groups to /api/track. */
const counted = new Set<string>();
const waiting = new Set<string>();
const MAX_PER_REQUEST = 50;
let timer: ReturnType<typeof setTimeout> | undefined;

function send() {
  clearTimeout(timer);
  timer = undefined;
  const ids = [...waiting];
  waiting.clear();
  for (let i = 0; i < ids.length; i += MAX_PER_REQUEST) {
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seen: ids.slice(i, i + MAX_PER_REQUEST) }),
      keepalive: true,
    }).catch(() => {
      /* ignore: counting must not affect the page */
    });
  }
}

/** Watches one card; returns the clean-up. */
export function trackSeen(element: Element, apartmentId: string): (() => void) | undefined {
  if (counted.has(apartmentId) || typeof IntersectionObserver === "undefined") return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      if (counted.has(apartmentId)) return;
      counted.add(apartmentId);
      // Leaving the page sends what is still waiting.
      if (counted.size === 1) window.addEventListener("pagehide", send);
      waiting.add(apartmentId);
      timer ??= setTimeout(send, 2000);
    },
    { threshold: 0.5 },
  );
  observer.observe(element);
  return () => observer.disconnect();
}
