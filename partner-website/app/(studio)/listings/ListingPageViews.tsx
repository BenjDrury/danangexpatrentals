"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Apartment, Area } from "types";
import type { ListingDraft } from "@/lib/listing-import/draft";
import { draftFromForm, editedFields, keepTyped, readForm, type FormSnapshot } from "@/lib/listing-import/merge";
import { ImportFromPost } from "./new/ImportFromPost";
import { ListingForm } from "./ListingForm";
import { PageHeader } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function NewListingView({
  areas,
  estateCompanyId,
  isAdmin,
  usdVndRate,
  importText = false,
  importLink = false,
}: {
  areas: Pick<Area, "id" | "name">[];
  estateCompanyId: string;
  isAdmin?: boolean;
  usdVndRate: number;
  /** Paste-a-post import (needs the OpenAI key on the server). */
  importText?: boolean;
  /** Facebook link import (Apify and/or the regular scrape). */
  importLink?: boolean;
}) {
  const { t } = useLocale();
  // Each import remounts the form so its uncontrolled fields take the new values.
  const [draft, setDraft] = useState<{ values: ListingDraft; version: number } | null>(null);
  const version = draft?.version ?? 0;
  const formBox = useRef<HTMLDivElement>(null);
  /** The form as it was filled for them; anything different since then, they typed. */
  const prefilled = useRef<FormSnapshot>({});
  const typed = useRef(new Set<string>());
  const beforeImport = useRef<FormSnapshot | null>(null);

  function currentForm(): FormSnapshot {
    const form = formBox.current?.querySelector("form");
    return form ? readForm(form) : {};
  }

  useEffect(() => {
    prefilled.current = currentForm();
  }, [version]);

  function applyImport(values: ListingDraft): { kept: boolean } {
    const now = currentForm();
    for (const key of editedFields(prefilled.current, now)) typed.current.add(key);
    beforeImport.current = now;
    const merged = keepTyped(values, now, typed.current);
    setDraft({ values: merged.draft, version: version + 1 });
    return { kept: merged.kept };
  }

  /** Back to the form before the import, plus anything typed since. */
  function undoImport() {
    if (!beforeImport.current) return;
    const now = currentForm();
    const since = editedFields(prefilled.current, now);
    for (const key of since) typed.current.add(key);
    setDraft({ values: keepTyped(draftFromForm(beforeImport.current), now, since).draft, version: version + 1 });
    beforeImport.current = null;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 animate-fade-up">
      <PageHeader
        back={
          <Link href="/listings" className="mb-1 inline-block text-sm font-medium text-ocean hover:text-ocean-deep">
            {t("listings.back")}
          </Link>
        }
        title={t("listings.newTitle")}
        subtitle={t("listings.newSubtitle")}
      />
      <ImportFromPost
        linkAvailable={importLink}
        textAvailable={importText}
        onDraft={applyImport}
        onUndo={undoImport}
      />
      <div ref={formBox}>
        <ListingForm
          key={version}
          areas={areas}
          estateCompanyId={estateCompanyId}
          isAdmin={isAdmin}
          usdVndRate={usdVndRate}
          defaults={draft?.values}
        />
      </div>
    </div>
  );
}

/** @deprecated Edit is now `/listings/[id]?tab=details` — kept for any residual imports. */
export function EditListingView({
  areas,
  estateCompanyId,
  listing,
  isAdmin,
  usdVndRate,
}: {
  areas: Pick<Area, "id" | "name">[];
  estateCompanyId: string;
  listing: Apartment;
  isAdmin?: boolean;
  usdVndRate: number;
}) {
  const { t } = useLocale();

  return (
    <div className="mx-auto max-w-2xl space-y-5 animate-fade-up">
      <PageHeader
        back={
          <Link
            href={`/listings/${listing.id}`}
            className="mb-1 inline-block text-sm font-medium text-ocean hover:text-ocean-deep"
          >
            {t("listings.backToListing")}
          </Link>
        }
        title={t("listings.editTitle")}
        subtitle={listing.title}
      />
      <ListingForm
        areas={areas}
        estateCompanyId={estateCompanyId}
        listing={listing}
        isAdmin={isAdmin}
        usdVndRate={usdVndRate}
      />
    </div>
  );
}
