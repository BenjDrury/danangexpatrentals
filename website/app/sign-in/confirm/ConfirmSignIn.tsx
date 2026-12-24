"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { confirmLoginLink } from "@/app/actions/renter";
import { usePick } from "@/components/useLang";
import { capture } from "@/lib/analytics";
import { AuthCard, authButton } from "../AuthCard";
import { RENTER_ERRORS } from "../messages";

export function ConfirmSignIn({ token }: { token: string }) {
  const t = usePick();
  const router = useRouter();
  const [error, setError] = useState<keyof typeof RENTER_ERRORS | null>(token ? null : "link");
  const [pending, start] = useTransition();

  function confirm() {
    start(async () => {
      const result = await confirmLoginLink(token);
      if (!result.ok) {
        capture("renter_sign_in_failed", { method: "link", reason: result.error });
        return setError(result.error);
      }
      capture("renter_signed_in", { method: "link" });
      router.replace("/my-requests");
      router.refresh();
    });
  }

  if (error) {
    return (
      <AuthCard title={t("Sign in", "Đăng nhập")}>
        <p role="alert" className="mt-4 rounded-quieter bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {t(...RENTER_ERRORS[error])}
        </p>
        <Link href="/sign-in" className={`${authButton} mt-5 block text-center`}>
          {t("Get a new link", "Nhận liên kết mới")}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("Open My requests", "Mở Yêu cầu của tôi")}>
      <p className="mt-3 leading-relaxed text-muted">
        {t("Press the button to finish signing in on this device.", "Nhấn nút để hoàn tất đăng nhập trên thiết bị này.")}
      </p>
      <button type="button" onClick={confirm} disabled={pending} className={`${authButton} mt-6`}>
        {pending ? t("One moment…", "Vui lòng đợi…") : t("Sign in", "Đăng nhập")}
      </button>
    </AuthCard>
  );
}
