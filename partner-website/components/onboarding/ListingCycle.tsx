"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";
import { VALIDITY_FEED_DAYS, VALIDITY_STALE_DAYS } from "@/lib/listing-validity";
import { HomeArt } from "./HomeArt";

export type CycleScene = "live" | "ask" | "yes" | "hidden" | "post";

/** Where the marker sits on the loop. "hidden" is off the loop: the marker fades where it was. */
const STOP: Record<CycleScene, { left: string; top: string }> = {
  live: { left: "50%", top: "8%" },
  ask: { left: "94%", top: "50%" },
  yes: { left: "50%", top: "92%" },
  post: { left: "6%", top: "50%" },
  hidden: { left: "50%", top: "92%" },
};

// Sine easing on one axis and its mirror on the other traces a quarter of the ellipse.
const OUT = "cubic-bezier(0.39, 0.575, 0.565, 1)";
const IN = "cubic-bezier(0.47, 0, 0.745, 0.715)";
const EASE: Record<CycleScene, string> = {
  live: `${IN}, ${OUT}, ease`,
  ask: `${OUT}, ${IN}, ease`,
  yes: `${IN}, ${OUT}, ease`,
  post: `${OUT}, ${IN}, ease`,
  hidden: `${IN}, ${OUT}, ease`,
};

const BACKDROP: Record<CycleScene, string> = {
  live: "bg-palm-soft",
  ask: "bg-[#faf0dc]",
  yes: "bg-palm-soft",
  post: "bg-[#e3eff2]",
  hidden: "bg-sand",
};

const CONFETTI = [
  ["-4.6rem", "-2.6rem", "bg-coral"],
  ["-3rem", "-4.4rem", "bg-amber"],
  ["0rem", "-5rem", "bg-ocean"],
  ["3rem", "-4.4rem", "bg-palm"],
  ["4.6rem", "-2.6rem", "bg-coral"],
  ["5rem", "0.4rem", "bg-amber"],
  ["-5rem", "0.4rem", "bg-ocean"],
] as const;

const MOVE = "transition-all duration-700 ease-soft motion-reduce:transition-none";

/** One moment in the life of a listing. Changing `scene` animates from the previous one. */
export function ListingCycle({ scene }: { scene: CycleScene }) {
  const { t } = useLocale();
  const hidden = scene === "hidden";
  const posting = scene === "post";
  const pop = (on: boolean) => (on ? "scale-100 opacity-100" : "scale-50 opacity-0");

  return (
    <div className={`relative h-56 overflow-hidden rounded-xl ${BACKDROP[scene]} ${MOVE}`} aria-hidden>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <ellipse
          cx="50"
          cy="50"
          rx="44"
          ry="42"
          fill="none"
          stroke="#2f6f7e"
          strokeWidth="2"
          strokeDasharray="2 7"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className={`transition-opacity duration-700 ${hidden ? "opacity-10" : "opacity-40"}`}
        />
      </svg>
      <span
        className={`absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-ocean shadow-md motion-reduce:!transition-none ${hidden ? "opacity-0" : "opacity-100"}`}
        style={{
          ...STOP[scene],
          transitionProperty: "left, top, opacity",
          transitionDuration: "900ms",
          transitionTimingFunction: EASE[scene],
        }}
      />

      <div className="absolute left-1/2 top-1/2 w-32 -translate-x-1/2 -translate-y-1/2">
        {/* Photos and text slide out from behind the listing when it is time to post. */}
        {[
          ["-translate-x-[4.6rem] -translate-y-3 -rotate-12", "bg-[#8fc0cb]"],
          ["-translate-x-[4rem] translate-y-9 -rotate-6", "bg-[#e7b58f]"],
        ].map(([out, color]) => (
          <span
            key={color}
            className={`absolute left-8 top-8 h-12 w-16 rounded-md border-[3px] border-white shadow-md ${color} ${MOVE} ${posting ? out : "opacity-0"}`}
          />
        ))}
        <span
          className={`absolute left-8 top-6 flex h-16 w-14 flex-col gap-1.5 rounded-md bg-white p-2 shadow-md ${MOVE} ${posting ? "translate-x-[4.8rem] translate-y-1 rotate-6" : "opacity-0"}`}
        >
          <span className="h-1.5 w-full rounded-full bg-ocean/60" />
          <span className="h-1.5 w-full rounded-full bg-line" />
          <span className="h-1.5 w-3/4 rounded-full bg-line" />
          <span className="h-1.5 w-1/2 rounded-full bg-line" />
        </span>

        <div
          className={`relative overflow-hidden rounded-lg bg-white shadow-lg ${MOVE} ${hidden ? "scale-90 opacity-50 grayscale" : scene === "yes" ? "scale-105" : ""}`}
        >
          <HomeArt />
          <div className="space-y-1.5 p-2.5">
            <span className="block h-1.5 w-20 rounded-full bg-charcoal/70" />
            <span className="block h-1.5 w-12 rounded-full bg-line" />
          </div>
        </div>

        <span
          className={`absolute -left-3 -top-3 flex items-center gap-1 rounded-full px-2 py-1 text-[0.65rem] font-semibold text-white shadow ${MOVE} ${hidden ? "bg-muted" : "bg-palm"}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full bg-white ${hidden ? "" : "animate-soft-pulse"}`} />
          {t(hidden ? "cycle.badge.hidden" : "cycle.badge.live")}
        </span>

        <span
          className={`absolute -bottom-3 -left-9 rounded-md bg-white px-2 py-1 text-xs font-bold text-coral shadow-md ${MOVE} ${pop(scene === "ask" || hidden)}`}
        >
          {t("cycle.day", { days: hidden ? VALIDITY_STALE_DAYS : VALIDITY_FEED_DAYS })}
        </span>
        <span
          className={`absolute -top-6 left-16 origin-bottom-left whitespace-nowrap rounded-2xl rounded-bl-sm bg-ocean px-3 py-2 text-xs font-semibold text-white shadow-lg ${MOVE} ${pop(scene === "ask")}`}
        >
          {t("cycle.bubble")}
        </span>

        {CONFETTI.map(([x, y, color], i) => (
          <span
            key={`${x}${y}`}
            className={`absolute left-1/2 top-1/2 h-2 w-2 rounded-sm ${color} transition-all duration-1000 ease-soft motion-reduce:hidden ${scene === "yes" ? "opacity-100" : "opacity-0"}`}
            style={{
              transform: scene === "yes" ? `translate(${x}, ${y}) rotate(${i * 70}deg)` : "translate(0, 0) scale(0)",
              zIndex: -1,
            }}
          />
        ))}
        <span
          className={`absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-palm px-4 py-1.5 text-xs font-semibold text-white shadow-lg ${MOVE} ${pop(scene === "yes")}`}
        >
          ✓ {t("cycle.yesButton")}
        </span>
      </div>
    </div>
  );
}
