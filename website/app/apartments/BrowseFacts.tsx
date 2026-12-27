"use client";

import { Fragment } from "react";
import { useSearchParams } from "next/navigation";
import type { Area } from "types";
import { T } from "@/components/T";
import type { Text } from "@/lib/home-facts";
import { browseLink, linkToBrowseQuery } from "@/lib/apartment-search-params";

type Props = {
  facts: Text[];
  areaId?: string;
  unitType?: string;
  areas: Pick<Area, "id" | "name" | "canonical_area_name">[];
};

/** Homes and typical rent for this search. Hidden once a visitor changes a filter, because the figures no longer match. */
export function BrowseFacts({ facts, areaId, unitType, areas }: Props) {
  const { query } = linkToBrowseQuery(new URLSearchParams(useSearchParams()), areas);
  if (browseLink({ ...query, sort: undefined }, areas) !== browseLink({ areaId, unitType }, areas)) return null;
  return (
    <div className="mt-12 max-w-2xl border-t border-line pt-6">
      <h2 className="font-display text-xl font-semibold text-charcoal">
        <T en="Typical rents" vi="Giá thuê phổ biến" />
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
        {facts.map((s) => (
          <Fragment key={s.en}>
            <T en={s.en} vi={s.vi} />{" "}
          </Fragment>
        ))}
        <T
          en="Each home comes off the site 30 days after it was last posted or confirmed."
          vi="Mỗi căn được gỡ khỏi trang sau 30 ngày kể từ lần đăng hoặc xác nhận gần nhất."
        />
      </p>
    </div>
  );
}
