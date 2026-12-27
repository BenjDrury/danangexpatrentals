"use client";

import { useSearchParams } from "next/navigation";
import type { Area } from "types";
import { BrowseTitle } from "@/app/components/BrowseTitle";
import { linkToBrowseQuery } from "@/lib/apartment-search-params";

/** The heading follows the address, which changes when a visitor changes a filter. */
export function BrowseHeading({ areas }: { areas: Pick<Area, "id" | "name" | "canonical_area_name">[] }) {
  const params = useSearchParams();
  return <BrowseTitle query={linkToBrowseQuery(new URLSearchParams(params), areas).query} />;
}
