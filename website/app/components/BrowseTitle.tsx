"use client";

import { useTr } from "@/components/LangProvider";
import { T } from "@/components/T";
import { useLang } from "@/components/useLang";
import { browseTitle, describeBrowse, type BrowseQuery } from "@/lib/apartment-search-params";

/** What a set of filters shows, in the page's language: a heading, or `short` for a link. */
export function BrowseTitle({ query, short }: { query: Partial<BrowseQuery>; short?: boolean }) {
  const lang = useLang();
  const tr = useTr();
  if (lang !== "en" && lang !== "vi") return browseTitle(query, tr, { short });
  const { en, vi } = describeBrowse(query, { short });
  return <T en={en} vi={vi} />;
}
