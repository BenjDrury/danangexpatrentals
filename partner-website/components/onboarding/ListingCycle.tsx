"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { VALIDITY_FEED_DAYS, VALIDITY_STALE_DAYS } from "@/lib/listing-validity";

const SCENES = ["live", "ask", "yes", "post", "hidden"] as const;
type Scene = (typeof SCENES)[number];
const SCENE_MS = 3600;

/** Where the marker sits on the loop. "hidden" is off the loop, so the marker fades out. */
const STOP: Record<Scene, { left: string; top: string }> = {
  live: { left: "50%", top: "8%" },
  ask: { left: "94%", top: "50%" },
  yes: { left: "50%", top: "92%" },
  post: { left: "6%", top: "50%" },
  hidden: { left: "50%", top: "8%" },
};

// Sine easing on one axis and its mirror on the other traces a quarter of the ellipse.
const OUT = "cubic-bezier(0.39, 0.575, 0.565, 1)";
const IN = "cubic-bezier(0.47, 0, 0.745, 0.715)";
const EASE: Record<Scene, string> = {
  live: `${IN}, ${OUT}, ease`,
  ask: `${OUT}, ${IN}, ease`,
  yes: `${IN}, ${OUT}, ease`,
  post: `${OUT}, ${IN}, ease`,
  hidden: `${IN}, ${OUT}, ease`,
};

const BACKDROP: Record<Scene, string> = {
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

function Home() {
  return (
    <svg viewBox="0 0 128 76" className="block w-full" aria-hidden>
      <rect width="128" height="76" fill="#cfe5ea" />
      <circle cx="101" cy="19" r="9" fill="#f0bd62" />
      <path d="M0 52q16-6 32 0t32 0 32 0 32 0v24H0z" fill="#6fa9b6" />
      <path d="M0 63h128v13H0z" fill="#ecdcbf" />
      <rect x="38" y="25" width="44" height="42" rx="2" fill="#fff" />
      <path d="M33 27 60 9l27 18z" fill="#c45c3e" />
      <rect x="54" y="49" width="12" height="18" rx="1" fill="#2f6f7e" />
      <path d="M43 33h9v9h-9zM68 33h9v9h-9z" fill="#f6d998" />
      <path d="M103 67c1-13 0-20-3-28" stroke="#8a6a45" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path
        d="M100 39c-8-5-15-2-18 4 7-3 12-3 18-4zm0 0c-3-8-10-10-16-7 7 1 11 3 16 7zm0 0c8-5 16-2 18 4-6-3-12-3-18-4zm0 0c3-8 9-9 15-7-7 1-11 3-15 7z"
        fill="#3f6b55"
      />
    </svg>
  );
}

/** The life of a listing as a loop: live, checked, confirmed, posted. Plays by itself. */
export function ListingCycle() {
  const { t } = useLocale();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const scene = SCENES[index];

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % SCENES.length), SCENE_MS);
    return () => clearTimeout(timer);
  }, [playing, index]);

  const hidden = scene === "hidden";
  const posting = scene === "post";
  const pop = (on: boolean) => (on ? "scale-100 opacity-100" : "scale-50 opacity-0");

  return (
    <div>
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
            <Home />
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

      <p key={scene} className="mt-3 min-h-[2.75rem] animate-fade-up text-sm font-medium leading-snug text-charcoal">
        {t(`cycle.${scene}`, { days: hidden ? VALIDITY_STALE_DAYS : VALIDITY_FEED_DAYS })}
      </p>
      <div className="mt-1 flex items-center gap-1">
        {SCENES.map((s, i) => (
          <button
            key={s}
            type="button"
            aria-label={t("cycle.show", { n: i + 1 })}
            aria-current={i === index}
            onClick={() => {
              setPlaying(false);
              setIndex(i);
            }}
            className="p-1.5"
          >
            <span className={`block h-2 rounded-full ${MOVE} ${i === index ? "w-5 bg-ocean" : "w-2 bg-sand-deep"}`} />
          </button>
        ))}
        <button
          type="button"
          aria-label={t(playing ? "cycle.pause" : "cycle.play")}
          onClick={() => setPlaying((p) => !p)}
          className="ml-auto p-1.5 text-muted hover:text-ocean"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden>
            {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4 2.5v11l9-5.5z" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
