export const STEPS = [
  {
    en: { t: "Ask about a home, or tell us what you need", b: "Your budget, area, move-in date and how long you want to stay." },
    vi: { t: "Hỏi về một căn, hoặc cho biết bạn cần gì", b: "Ngân sách, khu vực, ngày dọn vào và thời gian muốn ở." },
  },
  {
    en: { t: "You get an email straight away", b: "If you told us what you need, it includes homes to start with. If you leave only a WhatsApp number, a person writes to you there." },
    vi: { t: "Bạn nhận email ngay", b: "Nếu bạn cho biết nhu cầu, email có sẵn vài căn để xem trước. Nếu chỉ để lại số WhatsApp, sẽ có người nhắn cho bạn qua đó." },
  },
  {
    en: { t: "We ask the agent", b: "We find out if the home is still free and pass on the answer." },
    vi: { t: "Chúng tôi hỏi môi giới", b: "Chúng tôi hỏi xem nhà còn trống không và báo lại cho bạn." },
  },
  {
    en: { t: "You view and decide", b: "We put you in touch with the agent. You see the home, check the owner’s papers, and sign with the owner or their agent. Our part ends there." },
    vi: { t: "Bạn xem nhà và quyết định", b: "Chúng tôi kết nối bạn với môi giới. Bạn xem nhà, kiểm tra giấy tờ của chủ nhà và ký với chủ nhà hoặc môi giới của họ. Phần việc của chúng tôi kết thúc ở đó." },
  },
];

/** Who does each part, shown on /why-us and /how-it-works and in their Markdown. */
export const WHO_DOES_WHAT = [
  {
    en: { step: "Ask if the home is still free", who: "We do. Agents with a partner account answer you directly." },
    vi: { step: "Hỏi xem nhà còn trống không", who: "Chúng tôi. Môi giới có tài khoản đối tác trả lời bạn trực tiếp." },
  },
  {
    en: { step: "Put you in touch with the agent", who: "We do." },
    vi: { step: "Kết nối bạn với môi giới", who: "Chúng tôi." },
  },
  {
    en: { step: "Show you the home", who: "The agent or owner." },
    vi: { step: "Dẫn bạn xem nhà", who: "Môi giới hoặc chủ nhà." },
  },
  {
    en: { step: "Check the owner’s ID and ownership certificate", who: "You, at the viewing. Our lease guide lists the papers." },
    vi: { step: "Kiểm tra căn cước và sổ hồng của chủ nhà", who: "Bạn, khi xem nhà. Hướng dẫn hợp đồng của chúng tôi liệt kê giấy tờ cần xem." },
    href: "/moving-guide/lease-and-deposit",
  },
  {
    en: { step: "Agree the price, sign and pay", who: "You and the owner or their agent." },
    vi: { step: "Thỏa thuận giá, ký và trả tiền", who: "Bạn và chủ nhà hoặc môi giới của họ." },
  },
  {
    en: { step: "Repairs, bills, renewal, deposit refund", who: "Your landlord or their agent. Our part ends when you sign." },
    vi: { step: "Sửa chữa, hóa đơn, gia hạn, hoàn cọc", who: "Chủ nhà hoặc môi giới của họ. Phần việc của chúng tôi kết thúc khi bạn ký." },
  },
];
