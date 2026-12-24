import type { RenterActionResult } from "@/app/actions/renter";

type ErrorCode = Extract<RenterActionResult, { ok: false }>["error"];

export const RENTER_ERRORS: Record<ErrorCode, [en: string, vi: string]> = {
  email: ["Enter a valid email address.", "Hãy nhập địa chỉ email hợp lệ."],
  busy: ["Too many tries. Wait 10 minutes and try again.", "Bạn đã thử quá nhiều lần. Hãy đợi 10 phút rồi thử lại."],
  failed: ["That didn't work. Try again in a moment.", "Chưa thực hiện được. Hãy thử lại sau giây lát."],
  link: ["This link has expired or was already used. Ask for a new one.", "Liên kết đã hết hạn hoặc đã được dùng. Hãy yêu cầu liên kết mới."],
  credentials: [
    "Email and password don't match. If you haven't set a password, use a sign-in link.",
    "Email và mật khẩu không khớp. Nếu bạn chưa đặt mật khẩu, hãy dùng liên kết đăng nhập.",
  ],
  staff: ["This is a Partner Studio account. Sign in at Partner Studio.", "Đây là tài khoản Partner Studio. Hãy đăng nhập tại Partner Studio."],
  password: ["Use 8 to 72 characters.", "Hãy dùng từ 8 đến 72 ký tự."],
  same: ["That is already your password.", "Đây đang là mật khẩu của bạn."],
  session: ["Sign in again with a new link, then set your password.", "Hãy đăng nhập lại bằng liên kết mới, rồi đặt mật khẩu."],
};
