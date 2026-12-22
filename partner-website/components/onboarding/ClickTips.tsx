"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import { HomeArt } from "./HomeArt";

export type TipScene = "more" | "rank" | "filters" | "fresh";

const BACKDROP: Record<TipScene, string> = {
  more: "bg-palm-soft",
  rank: "bg-[#e3eff2]",
  filters: "bg-[#faf0dc]",
  fresh: "bg-palm-soft",
};

/** Each scene holds its "before" state this long, then moves to the "after" state. */
const HOLD_MS = 700;

const MOVE = "transition-all duration-700 ease-soft motion-reduce:transition-none";
const SLOT = ["0rem", "3.6rem", "7.2rem"];

/** `yours` is the realtor's listing: the one the tip is about. */
const HOMES = [
  { id: "yours", roof: "#c45c3e", sky: "#cfe5ea" },
  { id: "second", roof: "#2f6f7e", sky: "#f8e3bd" },
  { id: "third", roof: "#3f6b55", sky: "#f1d3c6" },
] as const;

const SEARCHES: readonly MessageKey[] = ["tips.search.beds", "tips.search.area", "tips.search.price"];
const FAN = ["", "-translate-x-[6.9rem] translate-y-2 -rotate-6", "translate-x-[6.9rem] translate-y-2 rotate-6"];
const PHOTOS = ["#8fc0cb", "#e7b58f", "#9dbba6", "#f0cf8c", "#d99c86"];

const pop = (on: boolean) => (on ? "scale-100 opacity-100" : "scale-50 opacity-0");
const wait = (ms: number) => ({ transitionDelay: `${ms}ms` });

/** One tip, acted out. Changing `scene` plays the next one. */
export function ClickTips({ scene }: { scene: TipScene }) {
  const { t } = useLocale();
  const [playedScene, setPlayedScene] = useState<TipScene | null>(null);
  const after = playedScene === scene;

  useEffect(() => {
    const timer = setTimeout(() => setPlayedScene(scene), HOLD_MS);
    return () => clearTimeout(timer);
  }, [scene]);

  const more = scene === "more";
  const fresh = scene === "fresh";
  const rank = scene === "rank";
  const filters = scene === "filters";

  /** Where a result row sits, top to bottom. */
  function slot(i: number) {
    if (rank) return after ? i : [2, 0, 1][i];
    // The second home drops to the bottom, so the third moves up.
    return after ? [0, 2, 1][i] : i;
  }

  return (
    <div className={`relative h-56 overflow-hidden rounded-xl ${BACKDROP[scene]} ${MOVE}`} aria-hidden>
      <div className={`absolute inset-0 ${MOVE} ${more || fresh ? "" : "scale-90 opacity-0"}`}>
        {HOMES.map((home, i) => (
          <div
            key={home.id}
            className={`absolute left-1/2 w-24 -translate-x-1/2 ${MOVE} ${fresh ? "top-6" : "top-20"}`}
            style={{ zIndex: i === 0 ? 1 : 0 }}
          >
            <div className={`${MOVE} ${more && after ? FAN[i] : ""} ${i > 0 && !(more && after) ? "opacity-0" : ""}`}>
              <div className={`overflow-hidden rounded-lg bg-white shadow-lg ${MOVE} ${fresh ? "origin-top scale-125" : ""}`}>
                <div className={`${MOVE} ${fresh && !after ? "brightness-50 saturate-50" : ""}`}>
                  <HomeArt roof={home.roof} sky={home.sky} />
                </div>
                <div className="space-y-1.5 p-2">
                  <span className="block h-1.5 w-14 rounded-full bg-charcoal/70" />
                  <span className="block h-1.5 w-9 rounded-full bg-line" />
                </div>
              </div>
              <span
                className={`absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[0.65rem] font-semibold text-ocean shadow-md ${MOVE} ${pop(more && after)}`}
                style={wait(more && after ? 300 + i * 150 : 0)}
              >
                {t(SEARCHES[i])}
              </span>
            </div>
          </div>
        ))}

        <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
          {PHOTOS.map((color, i) => (
            <span
              key={color}
              className={`h-9 w-11 rounded-md border-2 border-white shadow-md ${MOVE} ${fresh && after ? "" : "translate-y-8 opacity-0"}`}
              style={{ backgroundColor: color, ...wait(fresh && after ? i * 110 : 0) }}
            />
          ))}
        </div>
        <span
          className={`absolute left-1/2 top-3 z-10 ml-5 whitespace-nowrap rounded-full bg-palm px-2.5 py-1 text-[0.65rem] font-semibold text-white shadow-md ${MOVE} ${pop(fresh && after)}`}
          style={wait(fresh && after ? 700 : 0)}
        >
          ✓ {t("tips.available")}
        </span>
      </div>

      <div className={`absolute inset-0 ${MOVE} ${rank || filters ? "" : "scale-90 opacity-0"}`}>
        <span
          className={`absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-ocean px-3 py-1 text-[0.65rem] font-semibold text-white shadow-md ${MOVE}`}
        >
          {t(filters ? "tips.filter" : "tips.sort")}
        </span>
        <div className="absolute left-1/2 top-12 w-64 -translate-x-1/2">
          {HOMES.map((home, i) => {
            const yours = i === 0;
            const missing = filters && i === 1;
            return (
              <div
                key={home.id}
                className={`absolute inset-x-0 flex h-12 items-center gap-2.5 rounded-lg bg-white p-1.5 pr-2.5 shadow-md ${MOVE} ${rank && yours ? "ring-2 ring-ocean" : ""} ${missing && after ? "scale-95 opacity-40 grayscale" : ""}`}
                style={{ top: SLOT[slot(i)], zIndex: yours ? 1 : 0 }}
              >
                <span className="w-14 shrink-0 overflow-hidden rounded">
                  <HomeArt roof={home.roof} sky={home.sky} />
                </span>
                <span className="flex-1 space-y-1.5">
                  <span className="block h-1.5 w-full max-w-[4rem] rounded-full bg-charcoal/70" />
                  <span className="block h-1.5 w-8 rounded-full bg-line" />
                </span>
                {rank && yours
                  ? (["tips.size", "tips.pool"] as const).map((key, n) => (
                      <span
                        key={key}
                        className={`whitespace-nowrap rounded-full bg-palm-soft px-2 py-0.5 text-[0.65rem] font-semibold text-palm ${MOVE} ${pop(after)}`}
                        style={wait(after ? n * 150 : 0)}
                      >
                        {t(key)}
                      </span>
                    ))
                  : null}
                {filters ? (
                  <span
                    className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${missing ? "bg-sand text-coral" : "bg-palm-soft text-palm"}`}
                  >
                    {t(missing ? "tips.deposit.missing" : "tips.deposit.set")}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
