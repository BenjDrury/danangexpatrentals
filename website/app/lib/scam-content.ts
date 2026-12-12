/** Avoid-scams copy, shared by /avoid-scams and its Markdown twin. */
export const WATCH_ITEMS = [
  {
    icon: "🏷️",
    en: { t: "Fake or outdated listings", b: "Photos and descriptions that don't match the place, or listings that are already rented. Often copied from other sites. Always verify current availability with the agent or a trusted middleman before you pay anything." },
    vi: { t: "Tin giả hoặc tin đã cũ", b: "Ảnh và mô tả không giống thực tế, hoặc nhà đã có người thuê. Tin thường bị sao chép từ nơi khác. Hãy luôn xác nhận nhà còn trống với môi giới hoặc người trung gian đáng tin trước khi trả bất cứ khoản nào." },
  },
  {
    icon: "💸",
    en: { t: "Deposit traps", b: "Being asked for a large deposit before you've seen the place or signed a contract. Or deposits that disappear if you back out. Legitimate agents and landlords usually have clear terms. Don't send money without a written agreement and, ideally, having seen the apartment (or a video tour)." },
    vi: { t: "Bẫy tiền cọc", b: "Bị yêu cầu cọc số tiền lớn khi chưa xem nhà hay ký hợp đồng, hoặc tiền cọc mất luôn nếu bạn đổi ý. Môi giới và chủ nhà đàng hoàng thường có điều khoản rõ ràng. Đừng chuyển tiền khi chưa có thỏa thuận bằng văn bản, và tốt nhất là đã xem nhà (hoặc xem qua video)." },
  },
  {
    icon: "📈",
    en: { t: "Agent markups for foreigners", b: "Some agents quote higher prices to foreigners. Get a sense of typical rents for the area (we share this when we send options) and ask what's included. A trusted contact who knows local pricing helps." },
    vi: { t: "Môi giới báo giá cao hơn cho người nước ngoài", b: "Một số môi giới nói giá cao hơn khi thấy khách là người nước ngoài. Hãy nắm mặt bằng giá của khu vực (chúng tôi chia sẻ khi gửi gợi ý) và hỏi rõ giá đã bao gồm những gì. Có người quen hiểu giá địa phương sẽ rất giúp ích." },
  },
  {
    icon: "✈️",
    en: { t: "Remote booking risks", b: "Booking from abroad is convenient but riskier if you're dealing with strangers. Use someone who verifies availability and the agent, and who communicates clearly in English. Avoid paying big sums before you have a contract and a way to verify the place exists." },
    vi: { t: "Rủi ro khi đặt nhà từ xa", b: "Đặt nhà từ nước ngoài thì tiện nhưng rủi ro hơn nếu làm việc với người lạ. Hãy nhờ người kiểm tra giúp nhà còn trống và môi giới là thật, và giao tiếp rõ ràng bằng tiếng Anh. Tránh chuyển số tiền lớn khi chưa có hợp đồng và chưa có cách xác minh căn nhà có thật." },
  },
  {
    icon: "⚡",
    en: { t: "Surprise utility charges", b: "Electricity, water, internet and building fees can be billed on top of the rent. Ask for the price per kWh of electricity and which fees are included, and have both written into the lease." },
    vi: { t: "Phí điện nước phát sinh bất ngờ", b: "Điện, nước, internet và phí quản lý có thể tính thêm ngoài tiền thuê. Hãy hỏi giá mỗi số điện, khoản nào đã bao gồm, và ghi cả hai vào hợp đồng." },
  },
  {
    icon: "🔒",
    en: { t: "Deposit held back at move-out", b: "Deductions for damage that was already there. Photograph and video the apartment on move-in day, sign a handover record with meter readings, and put the refund deadline in the lease." },
    vi: { t: "Bị giữ tiền cọc khi trả nhà", b: "Bị trừ tiền cho hư hỏng đã có từ trước. Hãy chụp ảnh, quay video căn hộ ngày dọn vào, ký biên bản bàn giao kèm chỉ số công tơ và ghi hạn hoàn cọc vào hợp đồng." },
  },
];

export const RED_FLAGS = [
  { en: "Pressure to pay a “holding” or “booking” fee before you’ve viewed the place.", vi: "Bị thúc ép trả phí “giữ chỗ” hoặc “đặt cọc” khi bạn chưa xem nhà." },
  { en: "The person won’t do a live video call or let you see the apartment in person.", vi: "Người kia không chịu gọi video trực tiếp, cũng không cho bạn đến xem nhà." },
  { en: "The name on the lease doesn’t match the name on the bank account you’re asked to pay.", vi: "Tên trên hợp đồng không khớp với tên chủ tài khoản ngân hàng bạn được bảo chuyển tiền." },
  { en: "No proof the person owns the apartment or has written authority to rent it out.", vi: "Không có giấy tờ chứng minh người đó sở hữu căn hộ hoặc được ủy quyền cho thuê bằng văn bản." },
  { en: "A price far below similar places in the same area.", vi: "Giá thấp hơn hẳn các căn tương tự trong cùng khu vực." },
  { en: "Several months’ rent demanded upfront with no written agreement.", vi: "Đòi trả trước nhiều tháng tiền thuê mà không có thỏa thuận bằng văn bản." },
];

export const SAFE_STEPS = [
  { en: { t: "See it first", b: "Visit in person, or do a live video walk-through at a time you choose." }, vi: { t: "Xem nhà trước", b: "Đến xem trực tiếp, hoặc gọi video xem nhà ở thời điểm bạn chọn." } },
  { en: { t: "Check who you’re dealing with", b: "Ask for proof of ownership or the owner’s written authority, and match names." }, vi: { t: "Biết rõ bạn đang làm việc với ai", b: "Yêu cầu giấy tờ sở hữu hoặc ủy quyền của chủ nhà bằng văn bản, và đối chiếu tên." } },
  { en: { t: "Read the lease", b: "Agree the deposit, refund terms, and what’s included in writing before paying." }, vi: { t: "Đọc kỹ hợp đồng", b: "Thống nhất tiền cọc, điều kiện hoàn cọc và những gì đã bao gồm bằng văn bản trước khi trả tiền." } },
  { en: { t: "Pay safely", b: "Pay only the party named on the lease, by bank transfer, and keep the receipt." }, vi: { t: "Thanh toán an toàn", b: "Chỉ trả cho bên có tên trong hợp đồng, bằng chuyển khoản ngân hàng, và giữ lại biên lai." } },
];

export const IF_PAID = [
  { en: "Stop sending money, and don’t pay any “recovery” or “release” fees.", vi: "Dừng chuyển tiền, và đừng trả bất kỳ khoản phí “lấy lại tiền” hay “giải tỏa” nào." },
  { en: "Save every message, receipt, and bank record.", vi: "Lưu lại mọi tin nhắn, biên lai và sao kê ngân hàng." },
  { en: "Contact your bank straight away to ask about tracing the transfer.", vi: "Liên hệ ngân hàng ngay để hỏi về việc truy soát giao dịch." },
  { en: "Report it to the local police.", vi: "Trình báo công an địa phương." },
  { en: "Warn the group or site where you found the listing.", vi: "Cảnh báo nhóm hoặc trang nơi bạn thấy tin đăng." },
];

export const FAQS = [
  {
    question: "What is the most common rental scam in Da Nang?",
    answer:
      "Fake or copied listings that ask for a deposit or “holding” fee before you’ve seen the apartment. Never pay before you’ve viewed the place and checked who you’re paying.",
  },
  {
    question: "Is it safe to rent an apartment before I arrive?",
    answer:
      "It can be, with care: do a live video viewing, check ownership, read the lease, and pay only the party named on it. If in doubt, book a short stay first and sign once you’re in Da Nang.",
  },
  {
    question: "Should I pay a deposit before signing a lease?",
    answer:
      "Only after you’ve seen the apartment and agreed the terms in writing. Be cautious of any request for money before a lease exists.",
  },
];

export const FAQS_VI = [
  { question: "Chiêu lừa thuê nhà phổ biến nhất ở Đà Nẵng là gì?", answer: "Tin giả hoặc tin sao chép, đòi bạn cọc hay “giữ chỗ” khi chưa xem căn hộ. Đừng bao giờ trả tiền trước khi xem nhà và biết rõ mình đang trả cho ai." },
  { question: "Thuê nhà trước khi đến Đà Nẵng có an toàn không?", answer: "Có thể, nếu bạn cẩn thận: xem nhà qua video trực tiếp, kiểm tra quyền sở hữu, đọc kỹ hợp đồng và chỉ trả cho bên có tên trong hợp đồng. Nếu còn lo, hãy thuê ngắn hạn trước và ký hợp đồng dài khi đã đến nơi." },
  { question: "Có nên đặt cọc trước khi ký hợp đồng không?", answer: "Chỉ sau khi bạn đã xem nhà và thỏa thuận các điều khoản bằng văn bản. Hãy thận trọng với mọi yêu cầu chuyển tiền khi chưa có hợp đồng." },
];


export const SUMMARY = {
  en: "To avoid rental scams in Da Nang: see the apartment in person or on a live video call before paying anything, ask for proof that the person owns it or has written authority to rent it out, sign a written lease, and pay only the party named on that lease by bank transfer. Walk away from anyone who wants a “holding” fee before a viewing.",
  vi: "Để tránh bị lừa khi thuê nhà ở Đà Nẵng: hãy xem căn hộ trực tiếp hoặc qua video trực tiếp trước khi trả bất cứ khoản nào, yêu cầu giấy tờ chứng minh người đó là chủ hoặc được ủy quyền cho thuê, ký hợp đồng bằng văn bản và chỉ chuyển khoản cho bên có tên trong hợp đồng. Đừng giao dịch với người đòi phí “giữ chỗ” khi bạn chưa xem nhà.",
};

/** How to confirm the person you pay may actually rent the place out. */
export const CHECK_OWNER = [
  { en: "Ask to see the certificate of ownership (the “pink book”, sổ hồng) for that apartment or building.", vi: "Đề nghị xem giấy chứng nhận quyền sở hữu (sổ hồng) của căn hộ hoặc tòa nhà." },
  { en: "Match the name on the certificate with the person’s ID card or passport.", vi: "Đối chiếu tên trên sổ với căn cước hoặc hộ chiếu của người đó." },
  { en: "If an agent or manager is signing, ask for the owner’s written authorisation and contact the owner if you can.", vi: "Nếu môi giới hoặc người quản lý đứng ra ký, yêu cầu văn bản ủy quyền của chủ nhà và liên hệ chủ nhà nếu được." },
  { en: "Check that the bank account you’re asked to pay carries the same name as the lease.", vi: "Kiểm tra tài khoản ngân hàng nhận tiền có cùng tên với bên cho thuê trong hợp đồng." },
  { en: "Ask whether the apartment can be registered for your temporary residence, which Vietnam requires for foreigners.", vi: "Hỏi căn hộ có đăng ký tạm trú được không — đây là yêu cầu của Việt Nam với người nước ngoài." },
];

export const CHANNELS = [
  { en: { t: "Facebook groups", b: "Fresh listings and quick replies, but nobody checks posts. Expect duplicates, homes already rented and some fake accounts." }, vi: { t: "Nhóm Facebook", b: "Tin mới và phản hồi nhanh, nhưng không ai kiểm duyệt. Hay gặp tin trùng, nhà đã cho thuê và một số tài khoản giả." } },
  { en: { t: "Local agents", b: "Can arrange viewings and translate. Ask who pays the commission and whether they are authorised by the owner." }, vi: { t: "Môi giới địa phương", b: "Sắp xếp xem nhà và phiên dịch được. Hãy hỏi ai trả hoa hồng và họ có được chủ nhà ủy quyền không." } },
  { en: { t: "Listing sites and agencies for foreigners", b: "English descriptions and clearer terms. Ask what they actually check and when the listing was last confirmed." }, vi: { t: "Trang tin và đơn vị cho người nước ngoài", b: "Mô tả tiếng Anh, điều khoản rõ hơn. Hãy hỏi họ kiểm tra những gì và tin được xác nhận lần cuối khi nào." } },
  { en: { t: "“For rent” signs on the street", b: "You meet at the property, which rules out many fakes. You still need to check ownership and get a written lease." }, vi: { t: "Biển “cho thuê” ngoài đường", b: "Bạn gặp ngay tại nhà nên loại được nhiều tin giả. Vẫn cần kiểm tra quyền sở hữu và ký hợp đồng." } },
];
