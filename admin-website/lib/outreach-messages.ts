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
    `Chào anh/chị! Em là Benji từ Da Nang Expat Rentals. Em có một khách đang quan tâm đến căn nhà của anh/chị: ${listing}${when}.`,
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
    `Chào anh/chị, em Benji của Da Nang Expat Rentals đây ạ. Em có thêm một khách đang quan tâm đến căn nhà của anh/chị: ${listing}${when}.`,
    `Tin đăng: ${i.url}`,
    "Căn này còn trống không ạ? Nếu còn, em sẽ gửi thông tin khách cho anh/chị ngay. Em vẫn không thu hoa hồng ạ.",
  ].join("\n\n");

  return { first, followup };
}

/** Nudge about a listing we already asked about: no reply yet, or a reply that settled nothing. */
export function buildFollowUpMessage(
  i: Pick<RealtorMessageInput, "title" | "priceDisplay" | "url"> & { replied: boolean },
): string {
  const price = formatPriceVi(i.priceDisplay);
  const listing = `"${i.title}"${price ? ` (${price})` : ""}`;
  return [
    `Chào anh/chị, em Benji của Da Nang Expat Rentals đây ạ. ${
      i.replied ? "Anh/chị kiểm tra giúp em được căn này chưa ạ" : "Em nhắn lại về căn nhà của anh/chị"
    }: ${listing}${i.replied ? "?" : "."}`,
    `Tin đăng: ${i.url}`,
    "Khách của em vẫn đang quan tâm. Căn này còn trống không ạ? Nếu đã cho thuê rồi, anh/chị báo em một tiếng để em báo lại khách nhé. Em cảm ơn anh/chị!",
  ].join("\n\n");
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
    `${greeting} Em là Benji, em làm Da Nang Expat Rentals (danangexpatrentals.com), trang tìm nhà cho người nước ngoài ở Đà Nẵng. Trang hoàn toàn miễn phí, em làm vì muốn việc thuê nhà ở Đà Nẵng dễ hơn cho người nước ngoài.`,
    `Em thấy anh/chị đăng nhiều căn cho thuê, và ${count} của anh/chị đã có trên trang em, em lấy từ các bài đăng công khai.`,
    "Em muốn mời anh/chị nhận lại các tin đó bằng một tài khoản đối tác, cũng miễn phí: tin hiển thị dưới tên anh/chị, anh/chị tự sửa giá, báo hết phòng, và nhận yêu cầu thuê từ khách nước ngoài. Em lo phần khách và tiếng Anh, anh/chị lo xem nhà và ký hợp đồng như bình thường.",
    "Nếu anh/chị không muốn tin xuất hiện trên trang em thì cứ nói, em gỡ ngay ạ.",
    "Anh/chị có muốn em gửi link đăng nhập không ạ?",
    "Benji",
  ].join("\n\n");

  const followup = [
    `Chào anh/chị, em Benji của Da Nang Expat Rentals đây ạ. Em nhắn lại về tài khoản đối tác miễn phí để anh/chị tự quản lý ${count} của mình trên trang em: sửa giá, báo hết phòng, và nhận yêu cầu thuê từ khách nước ngoài.`,
    "Nếu anh/chị muốn, em gửi link đăng nhập nhé. Còn nếu không muốn tin xuất hiện trên trang em thì cứ nói, em gỡ ngay ạ.",
    "Benji",
  ].join("\n\n");

  return { first, followup };
}

/** To a renter, in English: the realtors of what they asked about have been messaged. */
export function buildRenterUpdateMessage(i: { titles: string[] }): string {
  const one = i.titles.length === 1;
  return [
    "Hi, this is Benji from Da Nang Expat Rentals. Thanks for your request!",
    one
      ? `I've messaged the realtor of "${i.titles[0]}" and I'm waiting for their answer.`
      : [`I've messaged the realtors of the ${i.titles.length} homes you asked about and I'm waiting for their answers:`, ...i.titles.map((t) => `- ${t}`)].join("\n"),
    `I'll write to you as soon as ${one ? "I hear back" : "one of them gets back to me"}. If anything changes on your side, like your dates or budget, just tell me here.`,
    "Benji",
  ].join("\n\n");
}

/** After approving an introduction: where the realtor finds the renter's contact. No renter details in the message. */
export function buildIntroApprovedMessage(): string {
  const studioUrl = (process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com").replace(/\/$/, "");
  return [
    `Chào anh/chị, thông tin liên hệ của khách mà anh/chị muốn được giới thiệu đã có trên trang khách của anh/chị: ${studioUrl}/leads`,
    "Benji",
  ].join("\n\n");
}
