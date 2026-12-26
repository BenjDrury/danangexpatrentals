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
    <p className="mt-3 max-w-2xl text-sm text-charcoal sm:text-base">
      {facts.map((s) => (
        <Fragment key={s.en}>
          <T en={s.en} vi={s.vi} />{" "}
        </Fragment>
      ))}
    </p>
  );
}
