"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { startChat } from "@/app/(studio)/chats/actions";
import { Button } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";

/** Opens the chat with this renter. No approval needed; their contact details stay hidden. */
export function ChatButton({
  personId,
  readOnly,
  size = "sm",
  secondary,
}: {
  personId: string;
  readOnly: boolean;
  size?: "sm" | "md";
  secondary?: boolean;
}) {
  const { t } = useLocale();
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <Button
        type="button"
        size={size}
        variant={secondary ? "secondary" : "primary"}
        disabled={readOnly}
        loading={pending}
        onClick={() => {
          setFailed(false);
          start(async () => {
            const result = await startChat(personId).catch(() => ({ chatId: undefined }));
            if (result.chatId) router.push(`/chats/${result.chatId}`);
            else setFailed(true);
          });
        }}
      >
        {t("chats.write")}
      </Button>
      {failed ? <p role="alert" className="mt-2 text-sm text-coral-deep">{t("chats.error.failed")}</p> : null}
    </>
  );
}
