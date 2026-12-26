/** Shoreline of Da Nang and Hoi An as [lat, lng] lines, simplified to 25 m. © OpenStreetMap contributors (ODbL). */
const SHORE: [number, number][][] = [
  [[16.0792,108.2479],[16.0857,108.2491],[16.0885,108.25],[16.0919,108.2518],[16.0969,108.2537],[16.099,108.2554]],
  [[16.0984,108.2655],[16.0976,108.2658],[16.0959,108.2678],[16.0956,108.2679],[16.0951,108.2673],[16.095,108.2677],[16.0954,108.2693],[16.0978,108.2701],[16.0985,108.2719],[16.0988,108.2735],[16.0973,108.276],[16.0972,108.2769],[16.0978,108.278],[16.0972,108.2797],[16.0975,108.2798],[16.0973,108.2802],[16.098,108.2807],[16.0981,108.2815],[16.0986,108.2814],[16.099,108.2819]],
  [[15.9674,108.2896],[15.9783,108.2831],[15.9845,108.2797],[15.9874,108.2785],[15.9901,108.2767],[16.0233,108.2608],[16.0287,108.2586],[16.034,108.2558],[16.0408,108.253],[16.0567,108.2479]],
  [[15.9217,108.33],[15.9269,108.3233],[15.9378,108.3117],[15.952,108.2997],[15.9635,108.2917],[15.9674,108.2896]],
  [[15.9,108.3627],[15.9061,108.3528],[15.9059,108.3524],[15.9062,108.3516],[15.9085,108.3494],[15.9156,108.3382],[15.9217,108.33]],
  [[16.0644,108.247],[16.0706,108.2469],[16.0757,108.2473]],
  [[15.8858,108.3854],[15.8857,108.385],[15.8898,108.3801],[15.8903,108.3803],[15.8914,108.3784],[15.891,108.3782],[15.891,108.3775],[15.8921,108.3763],[15.8926,108.3764],[15.8924,108.3762],[15.894,108.3728],[15.899,108.3657],[15.8989,108.3649],[15.9,108.3627]],
  [[16.099,108.3009],[16.0967,108.3031],[16.096,108.3044],[16.0958,108.3061],[16.0968,108.3085],[16.0982,108.31],[16.0988,108.3102]],
  [[16.0757,108.2473],[16.0792,108.2479]],
  [[16.0595,108.2476],[16.0644,108.247]],
  [[16.0567,108.2479],[16.0595,108.2476]],
  [[16.0756,108.1797],[16.0761,108.1784],[16.0765,108.1788],[16.076,108.1793],[16.0754,108.1814],[16.0735,108.1899]],
  [[16.0765,108.1783],[16.0794,108.171],[16.0816,108.1666],[16.0854,108.1604],[16.0917,108.1514],[16.0963,108.1464],[16.0965,108.1458],[16.1019,108.1403],[16.1101,108.1336],[16.1133,108.1315]]
];

const M_PER_DEG = 111_195;
const COS = Math.cos((16.04 * Math.PI) / 180);
/** Streets are longer than the straight line; 80 m a minute is a normal walk. */
const DETOUR = 1.3;
const M_PER_MIN = 80;
const MAX_WALK_MIN = 20;

/** Straight-line metres from a point to the nearest shore. */
export function metresToBeach(lat: number, lng: number): number {
  let best = Infinity;
  for (const line of SHORE) {
    for (let i = 1; i < line.length; i++) {
      // Metres relative to the home itself.
      const [ax, ay] = [(line[i - 1][1] - lng) * M_PER_DEG * COS, (line[i - 1][0] - lat) * M_PER_DEG];
      const [bx, by] = [(line[i][1] - lng) * M_PER_DEG * COS, (line[i][0] - lat) * M_PER_DEG];
      const [dx, dy] = [bx - ax, by - ay];
      const length = dx * dx + dy * dy;
      const t = length ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / length)) : 0;
      best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
    }
  }
  return best;
}

/**
 * Walk to the beach in steps of 5 minutes, or null when it is over 20 minutes or we only know the area.
 * Homes are placed on their street or building, so this is "about", never exact.
 */
export function beachWalkMinutes(home: { lat?: number | null; lng?: number | null; location_precision?: string | null }): number | null {
  if (home.lat == null || home.lng == null) return null;
  if (home.location_precision !== "street" && home.location_precision !== "building") return null;
  const minutes = (metresToBeach(home.lat, home.lng) * DETOUR) / M_PER_MIN;
  const step = Math.max(5, Math.round(minutes / 5) * 5);
  return step <= MAX_WALK_MIN ? step : null;
}
