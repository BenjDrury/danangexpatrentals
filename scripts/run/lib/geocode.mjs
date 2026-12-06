/**
 * Free geocoding via OpenStreetMap Nominatim (max 1 request/second, results cached per run).
 * Sends only a building/street name plus "Da Nang, Vietnam". Never sends contact data.
 *
 * Returns the best precision we can honestly claim:
 *   building -> street -> area (centre of the listing's area)
 * Same-named streets exist all over Da Nang and Hoi An, so a hit counts only when it
 * lies within MAX_KM of the listing's area centre.
 */

const BOX = { latMin: 15.8, latMax: 16.3, lonMin: 107.95, lonMax: 108.45 };
const MAX_KM = 6;
const BUILDING_TYPES = new Set(["building", "apartments", "residential", "yes", "hotel", "house", "commercial"]);
const cache = new Map();
let lastCall = 0;

const inBox = (r) => +r.lat >= BOX.latMin && +r.lat <= BOX.latMax && +r.lon >= BOX.lonMin && +r.lon <= BOX.lonMax;

export function km(lat1, lon1, lat2, lon2) {
  const r = Math.PI / 180;
  return 6371 * Math.hypot((lon2 - lon1) * r * Math.cos(lat1 * r), (lat2 - lat1) * r);
}

async function search(q, near) {
  const key = `${q}|${near.lat}`;
  if (cache.has(key)) return cache.get(key);
  const wait = 1100 - (Date.now() - lastCall);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastCall = Date.now();
  const url =
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&countrycodes=vn&bounded=1` +
    `&viewbox=${BOX.lonMin},${BOX.latMax},${BOX.lonMax},${BOX.latMin}&q=${encodeURIComponent(q)}`;
  let hit = null;
  try {
    const res = await fetch(url, { headers: { "User-Agent": "listing-geocoder/1.0" }, signal: AbortSignal.timeout(20_000) });
    if (res.ok) {
      hit =
        (await res.json())
          .filter(inBox)
          .map((h) => ({ h, d: km(near.lat, near.lon, +h.lat, +h.lon) }))
          .filter((x) => x.d <= MAX_KM)
          .sort((a, b) => a.d - b.d)[0]?.h ?? null;
    }
  } catch {
    hit = null;
  }
  cache.set(key, hit);
  return hit;
}

/**
 * @param {{ building?: string|null, street?: string|null }} place
 * @param {{ lat: number, lon: number }} areaCentre
 * @returns {Promise<{ lat: number, lng: number, precision: "building"|"street"|"area" }>}
 */
export async function geocodeListing(place, areaCentre) {
  if (place.building) {
    const h = await search(`${place.building}, Da Nang, Vietnam`, areaCentre);
    if (h && BUILDING_TYPES.has(h.type)) return { lat: +h.lat, lng: +h.lon, precision: "building" };
  }
  if (place.street) {
    const h = await search(`${place.street}, Da Nang, Vietnam`, areaCentre);
    if (h) return { lat: +h.lat, lng: +h.lon, precision: "street" };
  }
  return { lat: areaCentre.lat, lng: areaCentre.lon, precision: "area" };
}
