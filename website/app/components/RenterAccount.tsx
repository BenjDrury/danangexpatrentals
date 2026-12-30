"use client";

import Link from "@/components/Link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { usePick } from "@/components/useLang";
import { RENTER_HINT_COOKIE } from "@/lib/renter/constants";

/** Which link or box to show. Only a hint: the pages check the real session. null until known. */
export function useRenterHint(): boolean | null {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    setSignedIn(document.cookie.split("; ").some((c) => c === `${RENTER_HINT_COOKIE}=1`));
  }, [pathname]);
  return signedIn;
}

/** Optional box in the request forms. Hidden for renters who are signed in already. */
export function CreateAccountBox() {
  const t = usePick();
  if (useRenterHint()) return null;
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-quieter border border-line px-4 py-3">
      <input type="checkbox" name="create_account" className="mt-1 size-4 shrink-0 accent-ocean" />
      <span className="text-sm">
        <span className="font-medium text-charcoal">
          {t("Create an account to chat with realtors directly", "Tạo tài khoản để nhắn tin trực tiếp với môi giới")}
        </span>
        <span className="mt-0.5 block text-muted">
          {t(
            "Agents with a partner account answer you in a chat on this site, and you see all your requests in one place. Optional: we email you a link to sign in, no password needed.",
            "Môi giới có tài khoản đối tác trả lời bạn qua tin nhắn ngay trên trang này, và bạn xem được mọi yêu cầu ở một nơi. Không bắt buộc: chúng tôi gửi liên kết đăng nhập qua email, không cần mật khẩu.",
          )}
        </span>
      </span>
    </label>
  );
}

/** Below "Thanks" after a request was sent. */
export function AccountAfterRequest({ account }: { account?: "sent" | "failed" }) {
  const t = usePick();
  const signedIn = useRenterHint();
  const link = "font-medium text-ocean underline underline-offset-2 transition hover:text-ocean-deep";
  if (account === "sent") {
    return (
      <p className="mt-4 text-sm text-charcoal">
        {t(
          "We're also sending you a link to sign in. Your requests and your chats with realtors are there. It works for 1 hour.",
          "Chúng tôi cũng gửi cho bạn liên kết để đăng nhập. Yêu cầu và tin nhắn với môi giới của bạn ở đó. Liên kết dùng được trong 1 giờ.",
        )}{" "}
        <Link href="/sign-in" className={link}>
          {t("Didn't get it?", "Chưa nhận được?")}
        </Link>
      </p>
    );
  }
  if (account === "failed") {
    return (
      <p className="mt-4 text-sm text-charcoal">
        {t("Your request is saved, but the sign-in email could not be sent.", "Yêu cầu của bạn đã được lưu, nhưng chưa gửi được email đăng nhập.")}{" "}
        <Link href="/sign-in" className={link}>
          {t("Ask for a new link", "Yêu cầu liên kết mới")}
        </Link>
      </p>
    );
  }
  if (signedIn) {
    return (
      <p className="mt-4 text-sm">
        <Link href="/my-requests" className={link}>
          {t("See my requests", "Xem yêu cầu của tôi")}
        </Link>
      </p>
    );
  }
  return null;
}
