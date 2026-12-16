/**
 * Ready-made Vietnamese WhatsApp messages to a realtor about a lead's request.
 * "first": we have never talked to this realtor. "followup": we already have a chat with them.
 * Addressed "anh/chị" because the realtor's gender is not known.
 */
export type RealtorMessageInput = {
  title: string;
  /** e.g. "~$360/month" */
  priceDisplay: string | null;
  /** The lead's free-text move date, e.g. "15th January". */
  moveDate: string | null;
  /** Public page of the listing. */
  url: string;
  /** The realtor already has an account, so the "we can create an account" line is dropped. */
  hasAccount: boolean;
};

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

/** "15th January" -> "ngày 15 tháng 1". Anything it cannot read is returned as typed. */
export function formatMoveDateVi(raw: string | null): string | null {
  const text = raw?.trim();
  if (!text) return null;
  const month = text.toLowerCase().match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/);
  if (!month) return text;
  const day = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\b(?!\s*(?:19|20)\d\d\b)/);
  const m = MONTHS[month[1]];
  return day && Number(day[1]) <= 31 ? `ngày ${Number(day[1])} tháng ${m}` : `tháng ${m}`;
}

/** "~$360/month" -> "khoảng $360/tháng". */
export function formatPriceVi(display: string | null): string | null {
  const text = display?.trim();
  if (!text) return null;
  return text.replace(/^~\s*/, "khoảng ").replace(/\/\s*month/i, "/tháng").replace(/\bper month\b/i, "/tháng");
}

export function buildRealtorMessages(i: RealtorMessageInput): { first: string; followup: string } {
  const price = formatPriceVi(i.priceDisplay);
  const move = formatMoveDateVi(i.moveDate);
  const listing = `"${i.title}"${price ? ` (${price})` : ""}`;
  const when = move ? `, khách muốn dọn vào khoảng ${move}` : "";

  const first = [
    `Chào anh/chị! Em đến từ Danang Expat Rental. Em có một khách đang quan tâm đến căn nhà của anh/chị: ${listing}${when}.`,
    `Căn nhà của anh/chị trên trang của em: ${i.url}`,
    [
      "Anh/chị cứ giữ toàn bộ tiền hoa hồng, em không lấy gì cả.",
      i.hasAccount
        ? ""
        : "Tin đăng của anh/chị đã có sẵn trên nền tảng của em rồi, em có thể tạo tài khoản và cho anh/chị quyền quản lý tin đăng đó.",
      "Nếu giao dịch thành công, em mong anh/chị cân nhắc đăng thêm các căn khác lên nền tảng của em trong tương lai.",
    ]
      .filter(Boolean)
      .join(" "),
    "Anh/chị có muốn em gửi thông tin chi tiết của khách không ạ?",
  ].join("\n\n");

  const followup = [
    `Chào anh/chị, em Benjamin của Danang Expat Rental đây ạ. Em có thêm một khách đang quan tâm đến căn nhà của anh/chị: ${listing}${when}.`,
    `Tin đăng: ${i.url}`,
    "Căn này còn trống không ạ? Nếu còn, em sẽ gửi thông tin khách cho anh/chị ngay. Em vẫn không thu hoa hồng ạ.",
  ].join("\n\n");

  return { first, followup };
}

/**
 * First messages to a realtor whose listings we already show, offering a free Partner Studio account.
 * "first": never messaged. "followup": a nudge when they did not answer. The invite link itself is
 * sent once they say yes (Create invite link on the task).
 */
export function buildInviteMessages(i: { name: string; listings: number }): { first: string; followup: string } {
  const name = i.name.trim();
  const greeting = name ? `Chào anh/chị ${name}!` : "Chào anh/chị!";
  const count = i.listings > 0 ? `${i.listings} tin` : "các tin";

  const first = [
    `${greeting} Em là Benji từ Danang Expat Rental (danangexpatrentals.com), trang tìm nhà thuê cho người nước ngoài ở Đà Nẵng. Em thấy anh/chị đăng nhiều căn cho thuê, và ${count} của anh/chị đã có sẵn trên trang của em rồi ạ.`,
    "Em có thể tạo cho anh/chị một tài khoản miễn phí để tự quản lý các tin đó: cập nhật giá, báo hết phòng, và nhận khách trực tiếp. Em không thu hoa hồng, khách liên hệ thẳng với anh/chị.",
    "Anh/chị có muốn em gửi link đăng nhập không ạ?",
  ].join("\n\n");

  const followup = [
    `Chào anh/chị, em Benji của Danang Expat Rental đây ạ. Em nhắn lại về tài khoản miễn phí để anh/chị tự quản lý ${count} đăng trên trang của em.`,
    "Hoàn toàn miễn phí và em không thu hoa hồng. Anh/chị có muốn em gửi link đăng nhập không ạ?",
  ].join("\n\n");

  return { first, followup };
}
