"use client";

import { useSearchParams } from "next/navigation";
import type { Area } from "types";
import { T } from "@/components/T";
import { describeBrowse, linkToBrowseQuery } from "@/lib/apartment-search-params";

/** The heading follows the address, which changes when a visitor changes a filter. */
export function BrowseHeading({ areas }: { areas: Pick<Area, "id" | "name" | "canonical_area_name">[] }) {
  const params = useSearchParams();
  const { en, vi } = describeBrowse(linkToBrowseQuery(new URLSearchParams(params), areas).query);
  return <T en={en} vi={vi} />;
}
