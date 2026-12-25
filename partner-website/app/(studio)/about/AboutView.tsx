"use client";

import Image from "next/image";
import { useLocale } from "@/lib/i18n/LocaleProvider";

/** A square photo in partner-website/public, for example "/benji.jpg". */
const PHOTO: string | null = "/benji.jpg";
const LINKEDIN_URL: string | null = null;

/** Who runs Da Nang Expat Rentals. */
export function AboutView() {
  const { t } = useLocale();
  return (
    <article className="mx-auto max-w-3xl animate-fade-up rounded-lg border border-line/80 bg-white/80 p-5 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
        {PHOTO ? (
          <Image
            src={PHOTO}
            alt="Benji"
            width={208}
            height={208}
            priority
            className="h-40 w-40 shrink-0 rounded-2xl object-cover sm:h-52 sm:w-52"
          />
        ) : null}
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold text-charcoal">{t("about.title")}</h1>
          <p className="mt-1 text-sm font-medium text-ocean">{t("about.role")}</p>
          <div className="mt-4 space-y-3 leading-relaxed text-charcoal/90">
            <p>{t("about.life")}</p>
            <p>{t("about.why")}</p>
            <p>{t("about.do")}</p>
          </div>
          {LINKEDIN_URL ? (
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex rounded-md border border-line bg-white px-3 py-1.5 text-sm font-semibold text-ocean transition hover:border-ocean/40"
            >
              {t("about.linkedin")}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
