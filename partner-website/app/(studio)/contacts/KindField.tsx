"use client";

import { CONTACT_KINDS, CONTACT_KIND_LABEL, type ContactKind } from "@/lib/contact-kind";
import { useLocale } from "@/lib/i18n/LocaleProvider";

/** Radio pair; nothing is checked for a contact that has not been tagged yet. */
export function KindField({ defaultKind }: { defaultKind: ContactKind | null }) {
  const { t } = useLocale();
  return (
    <fieldset className="text-sm sm:col-span-2">
      <legend className="font-medium text-charcoal">{t("contacts.kind.label")}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {CONTACT_KINDS.map((kind) => (
          <label
            key={kind}
            className="cursor-pointer rounded-quieter border border-line bg-white px-3.5 py-2 font-medium text-charcoal transition has-[:checked]:border-ocean has-[:checked]:bg-ocean/10 has-[:checked]:text-ocean has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ocean/30"
          >
            <input
              type="radio"
              name="kind"
              value={kind}
              defaultChecked={defaultKind === kind}
              className="sr-only"
            />
            {t(CONTACT_KIND_LABEL[kind])}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
