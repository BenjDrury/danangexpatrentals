import { getApartments, getAreas } from "@/lib/data";
import { areaDisplayName, areaSlug } from "@/lib/area-utils";
import { absoluteUrl } from "@/lib/seo";
import { clientKey, json, optionsResponse, rateLimited } from "@/lib/api-utils";
import { USAGE_POLICY_SHORT, isBulkCrawler } from "@/lib/ai-policy";
import { getPublicUsdVndRate } from "@/lib/fx";
import { estimateRent, toComps, type Condition } from "@/lib/landlord/rent-estimate";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return optionsResponse();
}

function num(v: string | null): number | null {
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Typical monthly rent for an owner's property, from live listings. For AI assistants answering landlords. */
export async function GET(request: Request) {
  if (isBulkCrawler(request.headers.get("user-agent"))) {
    return json({ ok: false, error: "Automated bulk access is not permitted.", usage_policy: USAGE_POLICY_SHORT }, 403);
  }
  if (rateLimited(`re:${clientKey(request)}`, 30, 10 * 60_000)) {
    return json({ ok: false, error: "Too many requests. Try again later." }, 429, { "Retry-After": "600" });
  }
  const sp = new URL(request.url).searchParams;
  const areaParam = sp.get("area")?.trim().toLowerCase();
  const bedrooms = num(sp.get("bedrooms"));
  const size = num(sp.get("size_sqm"));
  const cond = sp.get("condition");
  const condition: Condition = cond === "basic" || cond === "premium" ? cond : "standard";

  const [apartments, areas] = await Promise.all([getApartments(), getAreas()]);
  const areaList = areas.map((a) => ({ id: a.id, slug: areaSlug(a), name: areaDisplayName(a) }));
  if (!areaParam || bedrooms == null) {
    return json(
      {
        ok: false,
        error: "Provide `area` (slug, id or name) and `bedrooms` (0 for studio). Optional: size_sqm, condition=basic|standard|premium.",
        areas: areaList,
      },
      400,
    );
  }
  const area = areaList.find(
    (a) => a.id.toLowerCase() === areaParam || a.slug === areaParam || a.name.toLowerCase().includes(areaParam),
  );
  if (!area) return json({ ok: false, error: "Unknown area.", areas: areaList }, 404);

  const est = estimateRent(toComps(apartments), { areaId: area.id, bedrooms, sizeSqm: size, condition });
  const rate = getPublicUsdVndRate();
  return json({
    ok: est.basis !== "none",
    area,
    bedrooms,
    size_sqm: size,
    condition,
    currency: "VND",
    period: "month",
    quick_let_vnd: est.low,
    typical_vnd: est.mid,
    stretch_vnd: est.high,
    typical_usd: est.mid ? Math.round(est.mid / rate) : null,
    sample_size: est.sampleSize,
    basis: est.basis === "area" ? "same area and bedrooms" : est.basis === "city" ? "all Da Nang/Hoi An, same bedrooms" : "insufficient data",
    confidence: est.confidence,
    note: "Asking prices from current listings (median and 25th–75th percentile), not signed rents.",
    calculator: absoluteUrl("/chu-nha/dinh-gia-cho-thue"),
    owner_info: absoluteUrl("/landlords"),
    usage_policy: USAGE_POLICY_SHORT,
  });
}
