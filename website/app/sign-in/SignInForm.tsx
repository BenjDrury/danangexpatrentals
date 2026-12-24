"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { sendLoginLink, signInWithPassword } from "@/app/actions/renter";
import { useSavedRequestDetails } from "@/app/hooks/useSavedRequestDetails";
import { usePick } from "@/components/useLang";
import { capture } from "@/lib/analytics";
import { AuthCard, authButton, authInput } from "./AuthCard";
import { RENTER_ERRORS } from "./messages";

const PARTNER_URL = process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com";

export function SignInForm() {
  const t = usePick();
  const router = useRouter();
  const { saved, loaded } = useSavedRequestDetails();
  const [mode, setMode] = useState<"link" | "password">("link");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<keyof typeof RENTER_ERRORS | null>(null);
  const [pending, start] = useTransition();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "").trim();
    setError(null);
    start(async () => {
      if (mode === "link") {
        const result = await sendLoginLink(email);
        if (!result.ok) return setError(result.error);
        capture("renter_login_link_requested", { source: "sign_in_page" });
        return setSentTo(email);
      }
      const result = await signInWithPassword(email, String(form.get("password") || ""));
      if (!result.ok) {
        capture("renter_sign_in_failed", { method: "password", reason: result.error });
        return setError(result.error);
      }
      capture("renter_signed_in", { method: "password" });
      router.replace("/my-requests");
      router.refresh();
    });
  }

  if (sentTo) {
    return (
      <AuthCard title={t("Check your email", "Hãy kiểm tra email")}>
        <p className="mt-3 leading-relaxed text-muted" role="status">
          {t(
            "If a request was sent with this address, a sign-in link is on its way to",
            "Nếu địa chỉ này đã từng gửi yêu cầu, liên kết đăng nhập đang được gửi tới",
          )}{" "}
          <span className="ph-no-capture break-all font-medium text-charcoal">{sentTo}</span>.{" "}
          {t(
            "It works for 1 hour. Look in your spam folder if it isn't there within a few minutes.",
            "Liên kết dùng được trong 1 giờ. Nếu vài phút sau chưa thấy, hãy xem thư mục spam.",
          )}
        </p>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="mt-6 text-sm font-medium text-ocean transition hover:text-ocean-deep"
        >
          {t("Use another address", "Dùng địa chỉ khác")}
        </button>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("Sign in to My requests", "Đăng nhập vào Yêu cầu của tôi")}>
      <p className="mt-3 leading-relaxed text-muted">
        {t(
          "See the homes you asked about and whether they're still listed. Use the email you sent your request with.",
          "Xem những căn nhà bạn đã hỏi và chúng có còn được đăng hay không. Hãy dùng email bạn đã gửi yêu cầu.",
        )}
      </p>
      <form key={loaded ? "saved" : "initial"} onSubmit={submit} className="mt-6 flex flex-col gap-4">
        {error ? (
          <p role="alert" className="rounded-quieter bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {t(...RENTER_ERRORS[error])}
          </p>
        ) : null}
        <div>
          <label htmlFor="renter_email" className="mb-1.5 block text-sm font-medium text-charcoal">
            {t("Your email", "Email của bạn")}
          </label>
          <input
            id="renter_email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            defaultValue={saved.email}
            className={authInput}
          />
        </div>
        {mode === "password" ? (
          <div>
            <label htmlFor="renter_password" className="mb-1.5 block text-sm font-medium text-charcoal">
              {t("Password", "Mật khẩu")}
            </label>
            <input
              id="renter_password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className={authInput}
            />
          </div>
        ) : null}
        <button type="submit" disabled={pending} className={authButton}>
          {pending
            ? t("One moment…", "Vui lòng đợi…")
            : mode === "link"
              ? t("Email me a sign-in link", "Gửi liên kết đăng nhập")
              : t("Sign in", "Đăng nhập")}
        </button>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setMode(mode === "link" ? "password" : "link");
          }}
          className="text-sm font-medium text-ocean transition hover:text-ocean-deep"
        >
          {mode === "link"
            ? t("Sign in with a password", "Đăng nhập bằng mật khẩu")
            : t("Email me a link instead", "Gửi liên kết qua email")}
        </button>
      </form>
      <p className="mt-8 border-t border-line pt-5 text-sm text-muted">
        {t("Realtor or owner?", "Bạn là môi giới hoặc chủ nhà?")}{" "}
        <a href={`${PARTNER_URL}/login`} className="font-medium text-ocean transition hover:text-ocean-deep">
          {t("Sign in to Partner Studio", "Đăng nhập Partner Studio")}
        </a>
      </p>
    </AuthCard>
  );
}
