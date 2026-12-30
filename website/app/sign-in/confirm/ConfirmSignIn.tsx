"use client";

import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { confirmLoginLink } from "@/app/actions/renter";
import { usePick } from "@/components/useLang";
import { capture } from "@/lib/analytics";
import { AuthCard, authButton } from "../AuthCard";
import { RENTER_ERRORS } from "../messages";

export function ConfirmSignIn({ token, auto, next }: { token: string; auto: boolean; next: string }) {
  const t = usePick();
  const router = useRouter();
  const [error, setError] = useState<keyof typeof RENTER_ERRORS | null>(token ? null : "link");
  // Stays on until the next page has loaded, so the button never flips back in between.
  const [busy, setBusy] = useState(auto && !!token);
  const started = useRef(false);

  async function confirm() {
    if (started.current) return;
    started.current = true;
    setBusy(true);
    const result = await confirmLoginLink(token).catch(() => ({ ok: false, error: "failed" }) as const);
    if (!result.ok) {
      capture("renter_sign_in_failed", { method: "link", reason: result.error });
      started.current = false;
      setBusy(false);
      return setError(result.error);
    }
    capture("renter_signed_in", { method: "link" });
    router.replace(next);
  }

  useEffect(() => {
    if (auto && token) void confirm();
    // Once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <AuthCard title={t("Sign in", "Đăng nhập")}>
        <p role="alert" className="mt-4 rounded-quieter bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {t(...RENTER_ERRORS[error])}
        </p>
        <Link href={next === "/my-requests" ? "/sign-in" : `/sign-in?next=${next}`} className={`${authButton} mt-5 block text-center`}>
          {t("Get a new link", "Nhận liên kết mới")}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={next === "/my-requests" ? t("Open My requests", "Mở Yêu cầu của tôi") : t("Open your messages", "Mở tin nhắn của bạn")}>
      <p className="mt-3 leading-relaxed text-muted">
        {auto
          ? t("Signing you in.", "Đang đăng nhập cho bạn.")
          : t("Press the button to finish signing in on this device.", "Nhấn nút để hoàn tất đăng nhập trên thiết bị này.")}
      </p>
      <button type="button" onClick={confirm} disabled={busy} className={`${authButton} mt-6`}>
        {busy ? t("One moment…", "Vui lòng đợi…") : t("Sign in", "Đăng nhập")}
      </button>
    </AuthCard>
  );
}
