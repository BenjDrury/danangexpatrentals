import { sendTransactionalEmail } from "@/lib/email/resend";
import { getPublicSiteUrl } from "@/lib/public-url";
import { getServiceRoleClient } from "@/lib/supabase/server";

type Lang = "en" | "vi";

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const LINK_COPY = {
  en: {
    subject: "Your sign-in link for My requests",
    intro: "Use this link to sign in. You'll see the requests you sent us, their status and whether each home is still listed.",
    button: "Sign in",
    note: "The link works once, for 1 hour. If you didn't ask for it, you can ignore this email.",
  },
  vi: {
    subject: "Liên kết đăng nhập vào Yêu cầu của tôi",
    intro: "Dùng liên kết này để đăng nhập. Bạn sẽ thấy các yêu cầu đã gửi, trạng thái của từng yêu cầu và căn nhà có còn được đăng hay không.",
    button: "Đăng nhập",
    note: "Liên kết dùng được một lần, trong 1 giờ. Nếu bạn không yêu cầu, bạn có thể bỏ qua email này.",
  },
};

const STAFF_COPY = {
  en: {
    subject: "Sign in to Partner Studio instead",
    intro: "Someone asked for a renter sign-in link with this address. It belongs to a Partner Studio account, so you sign in there.",
    button: "Open Partner Studio",
    note: "If you didn't ask for this, you can ignore this email.",
  },
  vi: {
    subject: "Hãy đăng nhập vào Partner Studio",
    intro: "Có người yêu cầu liên kết đăng nhập dành cho khách thuê bằng địa chỉ này. Địa chỉ này thuộc về một tài khoản Partner Studio, nên bạn đăng nhập ở đó.",
    button: "Mở Partner Studio",
    note: "Nếu bạn không yêu cầu, bạn có thể bỏ qua email này.",
  },
};

function render(c: (typeof LINK_COPY)["en"], url: string) {
  return {
    subject: c.subject,
    text: [c.intro, "", `${c.button}: ${url}`, "", c.note, "", "Benji"].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;color:#2b2b2b;max-width:520px">
<p style="margin:0 0 16px;font-size:16px">${esc(c.intro)}</p>
<p style="margin:20px 0"><a href="${esc(url)}" style="display:inline-block;background:#2f6f7e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">${esc(c.button)}</a></p>
<p style="color:#666;font-size:13px">${esc(c.note)}</p>
<p>Benji</p>
</div>`,
  };
}

/**
 * Creates the renter's account if this is their first time, then emails the sign-in link. Only for addresses
 * that have sent a request. Partner and admin accounts are never touched: they get a pointer to their own
 * login. Never throws and never reports back what it found.
 */
export async function sendRenterLoginLink(email: string, lang: Lang): Promise<void> {
  try {
    const service = getServiceRoleClient();
    if (!service) return console.error("renter login: missing service role");

    const { data, error } = await service.rpc("renter_login_gate", { p_email: email }).single();
    if (error || !data) return console.error("renter login gate:", error?.message);
    const { outcome, signup_key } = data as { outcome: string; signup_key: string | null };
    if (outcome === "unknown" || outcome === "limited") return;

    if (outcome === "staff") {
      const studio = (process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com").replace(/\/$/, "");
      const sent = await sendTransactionalEmail({ to: email, ...render(STAFF_COPY[lang], `${studio}/login`) });
      if (sent.error) console.error("renter login email:", sent.error);
      return;
    }

    if (outcome === "new") {
      // No profiles row: that is what keeps renters out of everything staff can see.
      const created = await service.auth.admin.createUser({
        email,
        email_confirm: false,
        app_metadata: { account_type: "renter" },
        user_metadata: { renter_signup_key: signup_key },
      });
      if (created.error) return console.error("renter account:", created.error.message);
    }

    const link = await service.auth.admin.generateLink({ type: "magiclink", email });
    const token = link.data?.properties?.hashed_token;
    if (link.error || !token) return console.error("renter login link:", link.error?.message);

    // Straight to the main host: www only redirects there.
    const url = `${getPublicSiteUrl().replace("://www.", "://")}/sign-in/confirm?token_hash=${encodeURIComponent(token)}`;
    if (process.env.NODE_ENV !== "production") console.info("[dev] renter sign-in link:", url);
    const sent = await sendTransactionalEmail({ to: email, ...render(LINK_COPY[lang], url) });
    if (sent.error) console.error("renter login email:", sent.error);
  } catch (e) {
    console.error("renter login failed:", e);
  }
}
