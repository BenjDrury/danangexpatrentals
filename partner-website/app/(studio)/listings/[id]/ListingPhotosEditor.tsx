"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { uploadErrorKey } from "@/lib/upload-error";
import { Section } from "@/components/ui";
import { saveListingPhotos } from "../actions";

type Photos = { main: string; gallery: string[] };

type Props = {
  listingId: string;
  estateCompanyId: string;
  mainImage: string | null | undefined;
  images: string[] | null | undefined;
};

export function ListingPhotosEditor({
  listingId,
  estateCompanyId,
  mainImage,
  images,
}: Props) {
  const { t } = useLocale();
  const router = useRouter();
  const [main, setMain] = useState(mainImage ?? "");
  const [gallery, setGallery] = useState<string[]>(images ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [beforeRemoval, setBeforeRemoval] = useState<Photos | null>(null);
  const savedPhotos = useRef<Photos>({ main: mainImage ?? "", gallery: images ?? [] });
  const [pending, startTransition] = useTransition();

  /** Every change is saved at once. If that fails, the photos go back to what is stored. */
  function commit(next: Photos, undoTo: Photos | null = null) {
    setMain(next.main);
    setGallery(next.gallery);
    setSaved(false);
    setSaveError(null);
    setBeforeRemoval(null);
    startTransition(async () => {
      const result = await saveListingPhotos(listingId, next.main, next.gallery);
      if (result.error) {
        setMain(savedPhotos.current.main);
        setGallery(savedPhotos.current.gallery);
        setSaveError(result.error);
        return;
      }
      savedPhotos.current = next;
      setSaved(true);
      setBeforeRemoval(undoTo);
      router.refresh();
    });
  }

  const busy = pending || uploading;
  const all = [main, ...gallery].filter((u) => Boolean(u?.trim()));

  async function uploadFile(file: File): Promise<string | null> {
    const supabase = createClient();
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${estateCompanyId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("apartments").upload(path, file, {
      upsert: false,
      contentType: file.type || "image/jpeg",
    });
    if (error) {
      setUploadError(t(uploadErrorKey(error.message)));
      return null;
    }
    const { data } = supabase.storage.from("apartments").getPublicUrl(path);
    return data.publicUrl;
  }

  async function onMainFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    const url = await uploadFile(file);
    setUploading(false);
    if (url) commit({ main: url, gallery: [main, ...gallery].filter(Boolean) });
    e.target.value = "";
  }

  async function onGalleryFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    setUploadError(null);
    const urls: string[] = [];
    for (const file of files) {
      const url = await uploadFile(file);
      if (url) urls.push(url);
    }
    setUploading(false);
    if (urls.length) {
      const [first, ...rest] = [main, ...gallery, ...urls].filter(Boolean);
      commit({ main: first, gallery: rest });
    }
    e.target.value = "";
  }

  function removeUrl(url: string) {
    const [first = "", ...rest] = all.filter((u) => u !== url);
    commit({ main: first, gallery: rest }, { main, gallery });
  }

  function makeMain(url: string) {
    commit({ main: url, gallery: all.filter((u) => u !== url) });
  }

  return (
    <Section
      title={t("form.photos")}
      description={t("form.photosHint")}
      actions={
        <span className="text-xs text-muted" role="status">
          {pending ? t("form.saving") : saved ? `✓ ${t("form.saved")}` : t("photos.autosave")}
        </span>
      }
    >
      {main ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={main}
          alt=""
          className="h-40 w-full rounded-md object-cover sm:h-48"
        />
      ) : (
        <div className="flex h-32 items-center justify-center rounded-md bg-sand text-sm text-muted">
          {t("form.noMainPhoto")}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <label className="inline-flex cursor-pointer rounded-md border border-line bg-foam px-3 py-1.5 text-sm font-medium text-charcoal transition hover:border-ocean/40">
          {uploading ? t("form.uploading") : t("form.uploadMain")}
          <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={onMainFile} />
        </label>
        <label className="inline-flex cursor-pointer rounded-md border border-line bg-foam px-3 py-1.5 text-sm font-medium text-charcoal transition hover:border-ocean/40">
          {t("form.addGallery")}
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            disabled={busy}
            onChange={onGalleryFiles}
          />
        </label>
      </div>

      {all.length > 0 ? (
        <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
          {all.map((url) => {
            const isMain = url === main;
            return (
              <li key={url} className="group relative aspect-square overflow-hidden rounded-md bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="size-full object-cover" />
                {isMain ? (
                  <span className="absolute left-1 top-1 rounded bg-ocean/90 px-1 py-0.5 text-[10px] font-semibold uppercase text-white">
                    {t("gallery.mainBadge")}
                  </span>
                ) : null}
                <div className="absolute inset-x-0 bottom-0 flex gap-1 bg-charcoal/70 p-1 transition [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
                  {!isMain ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => makeMain(url)}
                      className="flex-1 rounded bg-white/90 px-1 py-1 text-[0.65rem] font-semibold text-charcoal"
                    >
                      {t("gallery.setMain")}
                    </button>
                  ) : null}
                  {all.length > 1 ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => removeUrl(url)}
                      className="rounded bg-coral/90 px-1.5 py-1 text-[0.65rem] font-semibold text-white"
                    >
                      {t("form.removePhoto")}
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {uploadError ? (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {uploadError}
        </p>
      ) : null}
      {beforeRemoval ? (
        <p className="mt-3 text-sm text-charcoal" role="status">
          {t("photos.removed")}{" "}
          <button
            type="button"
            className="font-semibold text-ocean hover:underline"
            onClick={() => commit(beforeRemoval)}
          >
            {t("photos.undo")}
          </button>
        </p>
      ) : null}
      {saveError ? (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {saveError}
        </p>
      ) : null}
    </Section>
  );
}
