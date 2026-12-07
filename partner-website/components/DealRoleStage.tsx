"use client";

import { useState, useTransition } from "react";
import { updateDealLink } from "@/app/(studio)/contacts/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  DEAL_ROLES,
  DEAL_ROLE_LABEL,
  DEAL_STAGES,
  DEAL_STAGE_LABEL,
  type DealRole,
  type DealStage,
} from "@/lib/deal-role";

const selectClass =
  "rounded-quieter border border-line bg-white px-2.5 py-1.5 text-sm font-medium text-charcoal disabled:opacity-50";

/** Role of a linked contact, plus the stage for prospects. Saves on change. */
export function DealRoleStage({
  dealId,
  role,
  stage,
}: {
  dealId: string;
  role: DealRole;
  stage: string;
}) {
  const { t } = useLocale();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function save(change: { role?: DealRole; stage?: DealStage }) {
    setError(null);
    start(async () => {
      const result = await updateDealLink(dealId, change);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={t("deal.role.label")}
        value={role}
        disabled={pending}
        onChange={(e) => save({ role: e.target.value as DealRole })}
        className={selectClass}
      >
        {DEAL_ROLES.map((r) => (
          <option key={r} value={r}>
            {t(DEAL_ROLE_LABEL[r])}
          </option>
        ))}
      </select>
      {role === "prospect" ? (
        <select
          aria-label={t("deal.stage.label")}
          value={stage}
          disabled={pending}
          onChange={(e) => save({ stage: e.target.value as DealStage })}
          className={selectClass}
        >
          {DEAL_STAGES.map((s) => (
            <option key={s} value={s}>
              {t(DEAL_STAGE_LABEL[s])}
            </option>
          ))}
        </select>
      ) : null}
      {error ? (
        <p className="text-sm text-coral-deep" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
