"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Apartment, Area } from "types";
import { T } from "@/components/T";
import { ApartmentCard } from "@/app/components/area/ApartmentCard";
import { TrackedLink } from "@/app/components/TrackedLink";
import { browseLink, browseQueryToParams, type BrowseQuery } from "@/lib/apartment-search-params";
import { areaDisplayName } from "@/lib/area-utils";
import { capture } from "@/lib/analytics";

/** What an old listing address says about the home, e.g. "2br-house-for-rent-in-cam-ha-…". */
function guessFromSlug(slug: string): BrowseQuery {
  const q: BrowseQuery = { sort: "recommended" };
  const beds = slug.match(/(?:^|-)(\d)-?(?:br|bed|pn)/)?.[1];
  if (beds) q.unitType = Number(beds) >= 3 ? "3br" : `${beds}br`;
  else if (/(^|-)studio/.test(slug)) q.unitType = "studio";
  if (/villa/.test(slug)) q.propertyType = "villa";
  else if (/house/.test(slug)) q.propertyType = "house";
  const area = (
    [
      [/an-thuong|my-an/, "DN-A"],
      [/son-tra|phuoc-my|man-thai/, "DN-B"],
      [/hai-chau/, "DN-C"],
      [/hoa-hai|fpt/, "DN-E"],
      [/hoa-xuan|cam-le/, "DN-G"],
      [/hoi-an|cam-ha/, "HA-A"],
    ] as const
  ).find(([re]) => re.test(slug));
  if (area) q.areaId = area[1];
  return q;
}

export function SimilarHomes({ areas }: { areas: Pick<Area, "id" | "name" | "canonical_area_name">[] }) {
  const slug = usePathname().split("/").pop() ?? "";
  const query = useMemo(() => guessFromSlug(slug), [slug]);
  const [homes, setHomes] = useState<Apartment[]>([]);

  useEffect(() => {
    let cancelled = false;
    const search = async (q: BrowseQuery): Promise<Apartment[]> => {
      const res = await fetch(`/api/apartments/search?${browseQueryToParams(q)}&limit=6`);
      return res.ok ? (await res.json()).apartments : [];
    };
    (async () => {
      let found = await search(query);
      if (found.length < 3) found = await search({ sort: "recommended", unitType: query.unitType });
      if (!cancelled) setHomes(found);
    })().catch(() => {});
    capture("removed_listing_viewed", { slug });
    return () => {
      cancelled = true;
    };
  }, [query, slug]);

  return (
    <>
      <div className="mt-8 grid min-h-[20rem] grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {homes.map((apt) => {
          const area = areas.find((a) => a.id === apt.area_id);
          const areaName = area ? areaDisplayName(area) : "Da Nang";
          const contact = new URLSearchParams({ areaId: apt.area_id, preferred_area: areaName, apartmentId: apt.id });
          return <ApartmentCard key={apt.id} apartment={apt} areaName={areaName} contactHref={`/contact?${contact}`} />;
        })}
      </div>
      <TrackedLink
        href={browseLink(query, areas)}
        event="explore_apartments_clicked"
        eventProps={{ source: "listing_gone" }}
        className="mt-10 inline-block rounded-xl bg-ocean px-6 py-3 text-sm font-semibold text-white transition hover:bg-ocean-deep"
      >
        <T en="See all matching homes" vi="Xem tất cả căn phù hợp" />
      </TrackedLink>
    </>
  );
}
