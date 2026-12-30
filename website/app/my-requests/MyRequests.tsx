"use client";

import Image from "next/image";
import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { setRenterPassword, signOutRenter } from "@/app/actions/renter";
import { authInput } from "@/app/sign-in/AuthCard";
import { ViewAsBar } from "@/app/messages/ViewAsBar";
import { AboutBenji } from "./AboutBenji";
import { RenterTabs } from "./RenterTabs";
import { RENTER_ERRORS } from "@/app/sign-in/messages";
import { useLang, usePick } from "@/components/useLang";
import { capture } from "@/lib/analytics";
import { MIN_PASSWORD } from "@/lib/renter/constants";
import type { RenterRequest, RequestStatus } from "@/lib/renter/requests";

type Text = [en: string, vi: string];

const STATUS: Record<RequestStatus, { label: Text; info: Text; style: string }> = {
  received: {
    label: ["Received", "Đã nhận"],
    info: ["We have your request.", "Chúng tôi đã nhận yêu cầu của bạn."],
    style: "bg-sand text-charcoal",
  },
  asked: {
    label: ["Agent asked", "Đã hỏi môi giới"],
    info: ["We asked the agent about this home.", "Chúng tôi đã hỏi môi giới về căn nhà này."],
    style: "bg-ocean/10 text-ocean-deep",
  },
  replied: {
    label: ["We wrote to you", "Đã nhắn cho bạn"],
    info: ["Look for our message in your email, WhatsApp or Zalo.", "Hãy xem tin nhắn của chúng tôi trong email, WhatsApp hoặc Zalo."],
    style: "bg-palm-soft text-palm",
  },
  closed: {
    label: ["Closed", "Đã đóng"],
    info: ["This request is closed. Send a new one if you're still looking.", "Yêu cầu này đã đóng. Hãy gửi yêu cầu mới nếu bạn vẫn đang tìm nhà."],
    style: "bg-sand text-muted",
  },
};

/** `viewing`: an admin looks at it as this renter, and can sign nobody out. */
export function MyRequests({ email, requests, unread, viewing }: { email: string; requests: RenterRequest[] | null; unread: number; viewing: boolean }) {
  const t = usePick();
  const router = useRouter();
  const [leaving, startLeaving] = useTransition();

  const viewed = useRef(false);
  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    capture("renter_requests_viewed", {
      request_count: requests?.length ?? null,
      live_home_count: requests?.filter((r) => r.home?.live).length ?? null,
    });
  }, [requests]);

  function signOut() {
    startLeaving(async () => {
      await signOutRenter();
      capture("renter_signed_out");
      router.replace("/");
    });
  }

  return (
    <div className="min-h-screen bg-foam pb-20 pt-28 sm:pt-36">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h1 className="sr-only">{t("My requests", "Yêu cầu của tôi")}</h1>
        <AboutBenji />
        <RenterTabs active="requests" unread={unread} />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="ph-no-capture text-sm [overflow-wrap:anywhere] text-muted">{email}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            disabled={leaving || viewing}
            className="rounded-quieter border border-line bg-white px-4 py-2 text-sm font-semibold text-charcoal transition hover:bg-sand disabled:opacity-60"
          >
            {leaving ? t("Signing out…", "Đang đăng xuất…") : t("Sign out", "Đăng xuất")}
          </button>
        </div>

        {requests === null ? (
          <p role="alert" className="mt-8 rounded-quieter bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {t("Your requests could not be loaded. Reload the page.", "Chưa tải được yêu cầu của bạn. Hãy tải lại trang.")}
          </p>
        ) : requests.length === 0 ? (
          <p className="mt-8 rounded-soft border border-line bg-white p-6 text-muted">
            {t("Requests you send with this email address show up here.", "Các yêu cầu bạn gửi bằng địa chỉ email này sẽ hiện ở đây.")}
          </p>
        ) : (
          <ul className="mt-8 flex flex-col gap-4">
            {requests.map((r) => (
              <RequestCard key={r.id} request={r} />
            ))}
          </ul>
        )}

        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ocean">
          <Link href="/apartments" className="transition hover:text-ocean-deep">
            {t("Browse apartments", "Xem căn hộ")} →
          </Link>
          <Link href="/contact" className="transition hover:text-ocean-deep">
            {t("Send a new request", "Gửi yêu cầu mới")} →
          </Link>
        </div>

        <fieldset disabled={viewing} className="contents">
          <PasswordForm email={email} />
        </fieldset>
      </div>
      {viewing ? <ViewAsBar email={email} /> : null}
    </div>
  );
}

function RequestCard({ request: r }: { request: RenterRequest }) {
  const t = usePick();
  const lang = useLang();
  const status = STATUS[r.status];
  const date = new Date(r.createdAt).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  });
  const title = r.home?.title ?? (r.isListing ? t("A home that was removed", "Căn nhà đã được gỡ") : t("Apartment search", "Tìm căn hộ"));
  const photo = r.home?.image ? (
    <Image
      src={r.home.image}
      alt=""
      fill
      sizes="(max-width: 640px) 100vw, 176px"
      className={`object-cover ${r.home.live ? "" : "opacity-60 grayscale"}`}
    />
  ) : null;

  const body = (
    <>
      {photo ? <span className="relative block aspect-[16/9] w-full shrink-0 bg-sand sm:aspect-auto sm:w-44">{photo}</span> : null}
      <span className="block min-w-0 flex-1 p-4 sm:p-5">
        <span className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className={`rounded-full px-2.5 py-1 ${status.style}`}>{t(...status.label)}</span>
          {r.isListing ? (
            <span className={`rounded-full border px-2.5 py-1 ${r.home?.live ? "border-palm/40 text-palm" : "border-line text-muted"}`}>
              {r.home?.live ? t("Still listed", "Còn được đăng") : t("No longer listed", "Không còn được đăng")}
            </span>
          ) : null}
        </span>
        <span className="mt-3 line-clamp-2 font-display text-lg font-semibold leading-snug text-charcoal">{title}</span>
        {r.home ? (
          <span className="mt-1 block text-sm text-muted">{[r.home.price, r.home.area].filter(Boolean).join(" · ")}</span>
        ) : !r.isListing && r.wishes.length > 0 ? (
          <span className="mt-1 block break-words text-sm text-muted">{r.wishes.join(" · ")}</span>
        ) : null}
        <span className="mt-3 block text-sm text-charcoal">{t(...status.info)}</span>
        <span className="mt-1 block text-sm text-muted">
          {t("Sent", "Đã gửi")} {date}
        </span>
        {r.home?.href ? (
          <span className="mt-3 block text-sm font-semibold text-ocean">{t("See the home", "Xem căn nhà")} →</span>
        ) : r.isListing ? (
          <Link href="/apartments" className="mt-3 inline-block py-1 text-sm font-semibold text-ocean transition hover:text-ocean-deep">
            {t("See homes listed now", "Xem các căn đang được đăng")} →
          </Link>
        ) : null}
      </span>
    </>
  );

  const card = "flex flex-col overflow-hidden rounded-soft border border-line bg-white sm:flex-row";
  return (
    <li>
      {r.home?.href ? (
        <Link
          href={r.home.href}
          onClick={() => capture("renter_request_home_clicked", { status: r.status })}
          className={`${card} transition hover:border-ocean/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean/40`}
        >
          {body}
        </Link>
      ) : (
        <div className={card}>{body}</div>
      )}
    </li>
  );
}

function PasswordForm({ email }: { email: string }) {
  const t = usePick();
  const [state, setState] = useState<"idle" | "saved" | keyof typeof RENTER_ERRORS>("idle");
  const [pending, start] = useTransition();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const password = String(new FormData(form).get("password") || "");
    start(async () => {
      const result = await setRenterPassword(password);
      if (!result.ok) return setState(result.error);
      capture("renter_password_set");
      form.reset();
      setState("saved");
    });
  }

  return (
    <details className="mt-12 rounded-soft border border-line bg-white p-5">
      <summary className="cursor-pointer text-sm font-semibold text-charcoal">
        {t("Set or change your password (optional)", "Đặt hoặc đổi mật khẩu (không bắt buộc)")}
      </summary>
      <p className="mt-3 text-sm text-muted">
        {t("With a password you can sign in without waiting for an email.", "Có mật khẩu, bạn đăng nhập được mà không cần chờ email.")}
      </p>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-3 sm:flex-row">
        {/* Lets password managers save the right login. */}
        <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
        <input
          type="password"
          name="password"
          required
          minLength={MIN_PASSWORD}
          maxLength={72}
          autoComplete="new-password"
          aria-label={t("New password", "Mật khẩu mới")}
          placeholder={t("New password, 8 characters or more", "Mật khẩu mới, từ 8 ký tự")}
          className={authInput}
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-quieter bg-ocean px-5 py-3 text-sm font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-60"
        >
          {pending ? t("Saving…", "Đang lưu…") : t("Save password", "Lưu mật khẩu")}
        </button>
      </form>
      {state !== "idle" ? (
        <p role="status" className={`mt-3 text-sm font-medium ${state === "saved" ? "text-palm" : "text-red-800"}`}>
          {state === "saved" ? t("Password saved.", "Đã lưu mật khẩu.") : t(...RENTER_ERRORS[state])}
        </p>
      ) : null}
    </details>
  );
}
