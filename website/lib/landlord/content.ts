export type Locale = "vi" | "en";

export type GuideSection = {
  h: string;
  p?: string[];
  items?: string[];
  faq?: { question: string; answer: string }[];
  links?: { label: string; href: string }[];
};
export type GuideCopy = {
  slug: string;
  title: string;
  description: string;
  intro: string;
  sections: GuideSection[];
};
export type Guide = { id: string; updated: string; vi: GuideCopy; en: GuideCopy };

/** Routes per locale. Vietnamese is the default, English is the twin. */
export const BASE = { vi: "/chu-nha", en: "/landlords" } as const;
export const PATHS = {
  vi: { guides: "/chu-nha/huong-dan", calc: "/chu-nha/dinh-gia-cho-thue", prices: "/chu-nha/gia-thue", requests: "/chu-nha/khach-tim-nha" },
  en: { guides: "/landlords/guides", calc: "/landlords/rent-price-calculator", prices: "/landlords/rent-prices", requests: "/landlords/renter-requests" },
} as const;

export const applyHref = (l: Locale) => (l === "vi" ? "/chu-nha/dang-ky" : "/partners/apply");
export const guidePath = (g: Guide, l: Locale) => `${PATHS[l].guides}/${g[l].slug}`;

const DISCLAIMER = {
  vi: "Thông tin mang tính tham khảo chung, không phải tư vấn pháp lý hay thuế. Quy định thay đổi thường xuyên — hãy xác nhận với cơ quan thuế, công an phường/xã hoặc luật sư trước khi áp dụng.",
  en: "General information only, not legal or tax advice. Rules change often — confirm with the tax office, your local police or a lawyer before acting.",
};
export const GUIDE_DISCLAIMER = DISCLAIMER;

export const GUIDES: Guide[] = [
  {
    id: "rent-or-sell",
    updated: "2026-12-06",
    vi: {
      slug: "cho-thue-hay-ban-can-ho",
      title: "Nên bán hay cho thuê căn hộ, nhà ở Đà Nẵng?",
      description:
        "So sánh bán và cho thuê căn hộ, nhà ở Đà Nẵng: lợi suất cho thuê, dòng tiền, rủi ro bỏ trống và cách tính nhanh để quyết định.",
      intro:
        "Nhiều chủ nhà ở Đà Nẵng băn khoăn giữa bán và cho thuê. Không có đáp án chung — nhưng có một phép tính đơn giản giúp bạn quyết định có cơ sở.",
      sections: [
        {
          h: "Bước 1: Tính lợi suất cho thuê",
          p: [
            "Lợi suất gộp = (tiền thuê mỗi tháng × 12) ÷ giá trị căn nhà. Ví dụ căn trị giá 3 tỷ cho thuê 15 triệu/tháng cho lợi suất gộp 6%/năm.",
            "Hãy trừ ít nhất 1 tháng bỏ trống mỗi năm, chi phí bảo trì và thuế. Công cụ định giá của chúng tôi tính sẵn lợi suất khi bạn nhập giá trị căn nhà.",
          ],
        },
        {
          h: "Khi nào nên cho thuê",
          items: [
            "Bạn chưa cần dòng tiền lớn ngay và tin giá bất động sản sẽ giữ hoặc tăng.",
            "Căn nhà ở khu khách nước ngoài thuê nhiều (An Thượng, Mỹ Khê, Sơn Trà, Hải Châu).",
            "Lợi suất sau thuế và chi phí cao hơn lãi tiết kiệm bạn có thể nhận.",
            "Bạn muốn giữ tài sản cho gia đình hoặc dùng lại sau này.",
          ],
        },
        {
          h: "Khi nào nên bán",
          items: [
            "Bạn cần vốn cho việc khác và lợi suất cho thuê thấp (dưới lãi tiết kiệm).",
            "Căn nhà cần sửa chữa lớn mà bạn không muốn đầu tư.",
            "Bạn ở xa, khó quản lý người thuê.",
          ],
        },
        {
          h: "Chúng tôi giúp được gì",
          p: [
            "Chúng tôi chuyên về cho thuê, không môi giới mua bán. Nếu bạn muốn thử cho thuê trước khi quyết định, chúng tôi giúp đăng tin và giới thiệu khách nước ngoài — bạn không bị ràng buộc phải giữ căn nhà lâu dài.",
          ],
        },
      ],
    },
    en: {
      slug: "rent-out-or-sell-your-property",
      title: "Should you rent out or sell your Da Nang apartment or house?",
      description:
        "Rent or sell in Da Nang: rental yield, cash flow, vacancy risk and a quick calculation to help you decide.",
      intro:
        "Many owners in Da Nang are torn between selling and renting out. There is no universal answer, but one simple calculation makes the decision far easier.",
      sections: [
        {
          h: "Step 1: Work out the rental yield",
          p: [
            "Gross yield = (monthly rent × 12) ÷ property value. A 3 billion ₫ apartment renting at 15 million ₫/month yields 6% gross.",
            "Subtract at least one vacant month a year, maintenance and tax. Our price calculator shows the yield when you enter your property value.",
          ],
        },
        {
          h: "When renting makes sense",
          items: [
            "You don’t need the capital now and expect values to hold or grow.",
            "The home is in an area foreigners rent heavily (An Thuong, My Khe, Son Tra, Hai Chau).",
            "Net yield after tax and costs beats what you would earn on savings.",
            "You want to keep the asset for family or later use.",
          ],
        },
        {
          h: "When selling makes sense",
          items: [
            "You need the capital elsewhere and the rental yield is low.",
            "The property needs major work you don’t want to fund.",
            "You live far away and can’t manage tenants.",
          ],
        },
        {
          h: "How we help",
          p: [
            "We specialise in rentals and do not broker sales. If you want to test the rental market before deciding, we help you list and introduce foreign renters, with no obligation to hold long term.",
          ],
        },
      ],
    },
  },
  {
    id: "pricing",
    updated: "2026-12-22",
    vi: {
      slug: "cach-dinh-gia-cho-thue-can-ho",
      title: "Cách định giá cho thuê căn hộ ở Đà Nẵng cho khách nước ngoài",
      description:
        "Định giá cho thuê đúng giúp cho thuê nhanh và giá tốt: so sánh tin cùng khu, cùng số phòng ngủ và diện tích, rồi điều chỉnh theo nội thất.",
      intro:
        "Giá quá cao thì bỏ trống, quá thấp thì mất tiền mỗi tháng. Cách đáng tin nhất là so sánh với các tin đang cho thuê thật cùng khu vực.",
      sections: [
        {
          h: "Tóm tắt",
          p: [
            "Để định giá cho thuê căn hộ ở Đà Nẵng cho khách nước ngoài: tìm 5–10 tin đang đăng cùng khu và cùng số phòng ngủ, lấy giá trung vị, điều chỉnh theo nội thất và tình trạng, rồi đăng ở mức từ trung vị đến phân vị 75%.",
          ],
        },
        {
          h: "Chuẩn bị trước khi định giá",
          items: [
            "Khu vực, số phòng ngủ và diện tích (m²).",
            "Danh sách nội thất, thiết bị và tiện ích tòa nhà như hồ bơi, gym, chỗ để xe.",
            "Các khoản tính riêng: điện, nước, internet, phí quản lý tòa nhà.",
            "Thời hạn thuê tối thiểu và ngày có thể dọn vào.",
            "Ảnh hiện trạng, để so với các tin tương đương.",
          ],
        },
        {
          h: "Ba yếu tố quyết định giá",
          items: [
            "Khu vực: cùng một căn 2 phòng ngủ, giá ở An Thượng thường khác xa Liên Chiểu.",
            "Số phòng ngủ và diện tích: so sánh giá trên mỗi m² khi biết diện tích.",
            "Tình trạng và nội thất: nội thất đầy đủ, mới, có hồ bơi/gym thường cho thuê giá cao hơn.",
          ],
        },
        {
          h: "Quy trình 4 bước",
          items: [
            "Tìm 5–10 tin đang cho thuê cùng khu, cùng số phòng ngủ.",
            "Lấy khoảng giữa (trung vị), không lấy tin rẻ nhất hay đắt nhất.",
            "Điều chỉnh: nội thất cơ bản −10%, cao cấp +10–15%.",
            "Đặt giá trong khoảng trung vị đến phân vị 75% và thương lượng xuống nếu cần.",
          ],
        },
        {
          h: "Dùng công cụ của chúng tôi",
          p: [
            "Công cụ định giá lấy dữ liệu từ các tin đang đăng trên website, hiển thị mức giá thấp – trung bình – cao cho khu vực của bạn và các căn tương đương để so sánh. Đây là giá niêm yết, không phải giá chốt hợp đồng, nên hãy dùng như điểm tham chiếu.",
          ],
        },
        {
          h: "Thuê dài hạn hay ngắn hạn",
          p: [
            "Khách nước ngoài thường hỏi thuê từ vài tháng đến một năm, nên hãy quyết định trước thời hạn tối thiểu bạn chấp nhận. Hợp đồng dài hạn (12 tháng trở lên) nên có giá tốt hơn một chút vì bạn giảm thời gian bỏ trống. Thuê ngắn hạn có thể tính cao hơn nhưng tốn công quản lý hơn.",
          ],
        },
        {
          h: "Câu hỏi thường gặp",
          faq: [
            { question: "Nên đăng giá bằng đồng hay đô la?", answer: "Hãy niêm yết và ghi trong hợp đồng bằng đồng Việt Nam. Bạn có thể ghi thêm mức quy đổi sang đô la để khách dễ hình dung." },
            { question: "Bao lâu nên xem lại giá?", answer: "Xem lại khi tin đã đăng vài tuần mà ít người hỏi, và trước mỗi lần gia hạn. So lại với các tin đang đăng cùng khu, vì giá thay đổi theo mùa và nguồn cung." },
            { question: "Có nên gộp điện nước vào giá thuê?", answer: "Với hợp đồng dài hạn, tính điện theo công tơ rõ ràng hơn cho cả hai bên. Nếu gộp, hãy ghi mức sử dụng tối đa đã bao gồm." },
          ],
        },
      ],
    },
    en: {
      slug: "how-to-price-your-rental-in-da-nang",
      title: "How to price your Da Nang rental for foreign tenants",
      description:
        "Price right to rent fast at a good rate: compare live listings in the same area, bedrooms and size, then adjust for furnishing.",
      intro:
        "Price too high and it sits empty; too low and you lose money every month. The most reliable method is comparing with real, current listings nearby.",
      sections: [
        {
          h: "In short",
          p: [
            "To price a Da Nang rental for foreign tenants, find 5–10 live listings in the same area with the same number of bedrooms, take the median, adjust for furnishing and condition, and list between the median and the 75th percentile.",
          ],
        },
        {
          h: "What you need before you start",
          items: [
            "Area, number of bedrooms and size in m².",
            "A list of furniture, appliances and building facilities such as a pool, gym or parking.",
            "What is charged separately: electricity, water, internet, building management fee.",
            "Your minimum lease and the date the place is free.",
            "Current photos, to compare with similar listings.",
          ],
        },
        {
          h: "Three things that drive price",
          items: [
            "Area: the same 2-bedroom in An Thuong prices very differently from Lien Chieu.",
            "Bedrooms and size: compare price per m² when you know the size.",
            "Condition and furnishing: fully furnished, newer places with pool or gym earn more.",
          ],
        },
        {
          h: "A four-step process",
          items: [
            "Find 5–10 live listings in the same area with the same bedrooms.",
            "Take the middle (median), not the cheapest or most expensive.",
            "Adjust: basic furnishing −10%, premium +10–15%.",
            "List between the median and the 75th percentile, and be ready to negotiate down.",
          ],
        },
        {
          h: "Use our calculator",
          p: [
            "The calculator uses listings currently on our site to show a low, typical and high rent for your area, plus comparable homes. These are asking prices, not signed rents, so treat them as a reference.",
          ],
        },
        {
          h: "Long stay or short stay",
          p: [
            "Foreign tenants commonly ask for anything from a few months to a year, so decide your minimum lease first. Leases of 12 months or more can be priced slightly lower since you avoid vacancy. Shorter stays can bring higher rents but require more management.",
          ],
        },
        {
          h: "Common questions",
          faq: [
            { question: "Should I price in dong or dollars?", answer: "List the rent and write the lease in Vietnamese dong. You can add an approximate dollar figure so foreign tenants can compare." },
            { question: "How often should I review the price?", answer: "Review it if the listing has been live for a few weeks with few enquiries, and before each renewal. Compare again with live listings in the area, because prices move with season and supply." },
            { question: "Should utilities be included in the rent?", answer: "For long leases, metered electricity is clearer for both sides. If you include it, state the maximum usage that is covered." },
          ],
        },
      ],
    },
  },
  {
    id: "prepare",
    updated: "2026-12-06",
    vi: {
      slug: "chuan-bi-can-ho-cho-thue-checklist",
      title: "Checklist chuẩn bị căn hộ cho thuê để cho thuê nhanh hơn",
      description:
        "Danh sách việc cần làm trước khi đăng tin cho thuê: ảnh, wifi, nội thất, giấy tờ và thông tin khách nước ngoài quan tâm.",
      intro:
        "Căn được chuẩn bị tốt cho thuê nhanh hơn và giữ được giá. Đây là danh sách chúng tôi thấy hiệu quả nhất.",
      sections: [
        {
          h: "Căn hộ",
          items: [
            "Dọn dẹp sạch, sơn lại chỗ cũ, sửa vòi nước, điều hòa, rèm cửa.",
            "Wifi cáp quang ổn định — khách làm việc từ xa hỏi đầu tiên.",
            "Nước nóng, điều hòa mỗi phòng ngủ, máy giặt, bếp, tủ lạnh hoạt động tốt.",
            "Bàn làm việc và ghế thoải mái nếu có thể.",
          ],
        },
        {
          h: "Ảnh và thông tin tin đăng",
          items: [
            "10–20 ảnh sáng, ngang, chụp ban ngày; có phòng khách, bếp, từng phòng ngủ, toilet, ban công.",
            "Ghi rõ: diện tích m², số phòng ngủ, tầng, tiện ích tòa nhà, hướng nhìn.",
            "Giá rõ ràng; ghi điện, nước, internet, phí quản lý đã gồm hay chưa.",
            "Thời gian thuê tối thiểu và ngày có thể dọn vào.",
          ],
        },
        {
          h: "Giấy tờ",
          items: [
            "Giấy tờ chứng minh quyền sở hữu hoặc quyền cho thuê (sổ hồng/hợp đồng mua bán/ủy quyền).",
            "Bản hợp đồng thuê mẫu, tốt nhất song ngữ Việt – Anh.",
            "Danh sách đồ nội thất và tình trạng để bàn giao.",
          ],
        },
        {
          h: "Khi nhận khách",
          items: [
            "Trả lời nhanh (trong ngày) — khách nước ngoài thường liên hệ nhiều nơi.",
            "Cho phép xem nhà qua video để khách ở xa có thể quyết định.",
            "Cùng kiểm tra và chụp ảnh hiện trạng khi bàn giao.",
          ],
        },
      ],
    },
    en: {
      slug: "get-your-apartment-ready-to-rent-checklist",
      title: "Checklist: get your apartment ready to rent faster",
      description:
        "What to do before listing: photos, wifi, furnishing, paperwork and what foreign renters look for.",
      intro:
        "A well-prepared home rents faster and holds its price. This is the list we see work best.",
      sections: [
        {
          h: "The apartment",
          items: [
            "Deep clean, touch up paint, fix taps, air-con and curtains.",
            "Reliable fibre wifi; remote workers ask about it first.",
            "Hot water, air-con in each bedroom, washing machine, kitchen and fridge all working.",
            "A proper desk and comfortable chair if you can.",
          ],
        },
        {
          h: "Photos and listing details",
          items: [
            "10–20 bright landscape photos in daylight: living room, kitchen, each bedroom, bathroom, balcony.",
            "State size in m², bedrooms, floor, building amenities and view.",
            "Clear price; say whether electricity, water, internet and management fees are included.",
            "Minimum lease length and move-in date.",
          ],
        },
        {
          h: "Paperwork",
          items: [
            "Proof of ownership or right to lease (pink book, purchase contract or authorisation).",
            "A sample lease, ideally bilingual Vietnamese–English.",
            "An inventory of furniture and its condition for handover.",
          ],
        },
        {
          h: "When enquiries arrive",
          items: [
            "Reply the same day; foreign renters contact many places at once.",
            "Offer video viewings so remote renters can decide.",
            "Inspect together and photograph the condition at handover.",
          ],
        },
      ],
    },
  },
  {
    id: "expats-want",
    updated: "2026-12-06",
    vi: {
      slug: "khach-nuoc-ngoai-thue-nha-can-gi",
      title: "Người nước ngoài thuê nhà ở Đà Nẵng tìm kiếm điều gì?",
      description:
        "Hiểu khách thuê là expat và remote worker ở Đà Nẵng: ngân sách, thời gian thuê, khu vực ưa thích và điều họ cần ở căn hộ.",
      intro:
        "Khách nước ngoài khác khách thuê trong nước ở thời gian thuê, cách tìm nhà và kỳ vọng. Hiểu điều đó giúp bạn cho thuê dễ hơn.",
      sections: [
        {
          h: "Họ là ai",
          items: [
            "Remote worker và digital nomad, thường thuê 3–12 tháng.",
            "Giáo viên, nhân viên công ty nước ngoài, gia đình expat thuê dài hạn.",
            "Người nghỉ hưu và khách ở dài ngày, ưu tiên gần biển và tiện nghi.",
          ],
        },
        {
          h: "Điều họ quan tâm nhất",
          items: [
            "Vị trí: gần biển Mỹ Khê, An Thượng, quán cà phê, siêu thị, coworking.",
            "Wifi nhanh, điều hòa, nước nóng, nội thất đầy đủ, có thể dọn vào ngay.",
            "Giá và chi phí rõ ràng; không phát sinh bất ngờ.",
            "Hợp đồng bằng văn bản, tiền cọc minh bạch.",
            "Giao tiếp bằng tiếng Anh (hoặc qua người trung gian nói tiếng Anh).",
          ],
        },
        {
          h: "Họ tìm nhà bằng cách nào",
          p: [
            "Nhiều người tìm trên Google, nhóm Facebook, và nhờ trợ lý AI. Nhiều người đặt nhà trước khi đến Việt Nam nên cần ảnh thật, video và thông tin chính xác. Tin đăng bằng tiếng Anh với ảnh tốt được liên hệ nhiều hơn rõ rệt.",
          ],
        },
        {
          h: "Điều làm họ bỏ đi",
          items: [
            "Ảnh không đúng thực tế, giá thay đổi khi gặp mặt.",
            "Trả lời chậm hoặc không rõ còn trống hay không.",
            "Không có hợp đồng hoặc yêu cầu đặt cọc trước khi xem nhà.",
          ],
        },
      ],
    },
    en: {
      slug: "what-foreign-tenants-look-for-in-da-nang",
      title: "What foreign tenants look for when renting in Da Nang",
      description:
        "Understand expat and remote-worker renters in Da Nang: budgets, lease length, favourite areas and what they need from a home.",
      intro:
        "Foreign tenants differ from local ones in how long they stay, how they search and what they expect. Knowing this makes renting easier.",
      sections: [
        {
          h: "Who they are",
          items: [
            "Remote workers and digital nomads, typically 3–12 months.",
            "Teachers, foreign-company staff and expat families on longer leases.",
            "Retirees and long-stay visitors who want beach access and comfort.",
          ],
        },
        {
          h: "What matters most",
          items: [
            "Location: near My Khe beach, An Thuong, cafés, supermarkets and coworking.",
            "Fast wifi, air-con, hot water, full furnishing and move-in ready.",
            "Clear price and costs, no surprises.",
            "A written lease and a transparent deposit.",
            "Communication in English, directly or through an English-speaking intermediary.",
          ],
        },
        {
          h: "How they search",
          p: [
            "Many start on Google, Facebook groups and AI assistants. Many book before arriving in Vietnam, so they need real photos, video and accurate details. English listings with good photos get noticeably more enquiries.",
          ],
        },
        {
          h: "What puts them off",
          items: [
            "Photos that don’t match reality, or a price that changes at the viewing.",
            "Slow replies or unclear availability.",
            "No lease, or a request for a deposit before viewing.",
          ],
        },
      ],
    },
  },
  {
    id: "lease",
    updated: "2026-12-22",
    vi: {
      slug: "hop-dong-thue-nha-cho-nguoi-nuoc-ngoai",
      title: "Hợp đồng thuê nhà với người nước ngoài: những điều khoản cần có",
      description:
        "Các điều khoản chính khi cho người nước ngoài thuê nhà ở Đà Nẵng: tiền cọc, thời hạn, thanh toán, bàn giao, chấm dứt hợp đồng và ngôn ngữ.",
      intro:
        "Hợp đồng rõ ràng bảo vệ cả hai bên và tránh tranh chấp. Dưới đây là các điều khoản nên có. Hãy nhờ luật sư rà soát bản cuối cùng.",
      sections: [
        {
          h: "Tóm tắt",
          p: [
            "Hợp đồng cho người nước ngoài thuê nhà ở Đà Nẵng nên ghi: hai bên và giấy tờ, căn nhà và nội thất, thời hạn, giá thuê bằng đồng, tiền cọc và hạn hoàn cọc, cách tính điện nước, ai sửa chữa, cách chấm dứt sớm và ai khai báo tạm trú. Hợp đồng thuê nhà ở phải lập thành văn bản; không bắt buộc công chứng trừ khi hai bên muốn (Luật Nhà ở số 27/2023/QH15).",
          ],
        },
        {
          h: "Điều khoản nên có",
          items: [
            "Thông tin đầy đủ hai bên: họ tên, giấy tờ tùy thân/hộ chiếu, liên hệ.",
            "Địa chỉ và mô tả căn nhà, danh sách đồ nội thất kèm tình trạng.",
            "Thời hạn thuê, ngày bắt đầu, quy định gia hạn.",
            "Giá thuê, ngày và hình thức thanh toán (chuyển khoản/tiền mặt), tiền tệ.",
            "Tiền cọc: số tháng, điều kiện hoàn trả và thời hạn hoàn trả.",
            "Điện, nước, internet, phí quản lý: ai trả và tính thế nào.",
            "Quy định về sửa chữa, nuôi thú cưng, cho thuê lại, số người ở.",
            "Điều kiện chấm dứt sớm và thời gian báo trước của mỗi bên.",
            "Ai khai báo tạm trú cho khách và khi nào. Nếu giao cho người khác, ghi rõ việc ủy quyền.",
          ],
        },
        {
          h: "Giấy tờ hai bên nên cho nhau xem",
          items: [
            "Chủ nhà: CCCD hoặc hộ chiếu và giấy chứng nhận sở hữu, hoặc hợp đồng mua bán với chủ đầu tư nếu chưa có sổ.",
            "Người ký thay: giấy ủy quyền của chủ nhà.",
            "Khách thuê: hộ chiếu và visa, giấy miễn thị thực hoặc thẻ tạm trú còn hạn.",
            "Tên người nhận tiền trùng với tên bên cho thuê trong hợp đồng.",
            "Chỉ nhận và chuyển tiền cọc sau khi khách đã xem nhà và hai bên đã ký.",
          ],
        },
        {
          h: "Nên song ngữ",
          p: [
            "Hợp đồng song ngữ Việt – Anh giúp khách hiểu đúng điều khoản và giảm hiểu lầm. Ghi rõ bản nào được ưu tiên khi hai bản khác nhau.",
          ],
        },
        {
          h: "Bàn giao",
          items: [
            "Lập biên bản bàn giao có ảnh/video hiện trạng và số điện, nước ban đầu.",
            "Khi kết thúc, kiểm tra lại cùng khách và đối chiếu biên bản.",
          ],
        },
        {
          h: "Câu hỏi thường gặp",
          faq: [
            { question: "Hợp đồng thuê nhà có bắt buộc công chứng không?", answer: "Không bắt buộc, trừ khi hai bên muốn. Hợp đồng phải được lập thành văn bản (Luật Nhà ở số 27/2023/QH15)." },
            { question: "Khách trả nhà thì tình trạng thế nào là đúng?", answer: "Như khi nhận, trừ hao mòn tự nhiên, hoặc theo thỏa thuận (Bộ luật Dân sự 2015, Điều 482). Biên bản bàn giao có ảnh giúp hai bên đối chiếu." },
            { question: "Ai khai báo tạm trú cho khách nước ngoài?", answer: "Chủ sở hữu, người đại diện hoặc người được ủy quyền, trong vòng 12 giờ kể từ khi khách đến. Hãy ghi tên người chịu trách nhiệm trong hợp đồng." },
          ],
        },
        {
          h: "Lưu ý",
          p: [
            "Nếu cho thuê qua trung gian, hãy hỏi rõ ai ký hợp đồng và ai nhận tiền cọc. Da Nang Expat Rentals có thể chia sẻ mẫu danh sách điều khoản để bạn trao đổi với luật sư.",
            DISCLAIMER.vi,
          ],
        },
      ],
    },
    en: {
      slug: "lease-agreement-for-foreign-tenants",
      title: "Lease agreements with foreign tenants: the terms to include",
      description:
        "Key lease terms for renting to foreigners in Da Nang: deposit, term, payment, handover, termination and language.",
      intro:
        "A clear lease protects both sides and prevents disputes. These are the terms to include. Have a lawyer review the final version.",
      sections: [
        {
          h: "In short",
          p: [
            "A lease with a foreign tenant in Da Nang should state who the parties are, the property and its inventory, the term, the rent in dong, the deposit and refund deadline, how utilities are charged, who handles repairs, how either side can end early, and who declares the tenant’s temporary residence. A housing lease must be in writing; notarisation is optional (Housing Law No. 27/2023/QH15).",
          ],
        },
        {
          h: "Terms to include",
          items: [
            "Full details of both parties: names, ID/passport, contact.",
            "Property address and description, and an inventory with condition.",
            "Lease term, start date and renewal rules.",
            "Rent amount, due date, payment method and currency.",
            "Deposit: number of months, return conditions and return deadline.",
            "Electricity, water, internet, management fees: who pays and how it’s measured.",
            "Rules on repairs, pets, subletting and number of occupants.",
            "Early termination conditions and notice period for each side.",
            "Who declares the tenant’s temporary residence and when. If you delegate it, write the authorisation down.",
          ],
        },
        {
          h: "Papers each side should show",
          items: [
            "Owner: ID card or passport and the ownership certificate, or the purchase contract with the developer if no certificate has been issued.",
            "Anyone signing for the owner: the owner’s written authorisation.",
            "Tenant: passport and a valid visa, exemption or residence card.",
            "The name receiving payments matches the landlord named in the lease.",
            "The deposit changes hands only after the tenant has viewed the home and both sides have signed.",
          ],
        },
        {
          h: "Make it bilingual",
          p: [
            "A Vietnamese–English lease helps tenants understand the terms and reduces misunderstandings. State which version prevails if they differ.",
          ],
        },
        {
          h: "Handover",
          items: [
            "Write a handover record with photos/video and starting meter readings.",
            "At the end, inspect together and compare with the record.",
          ],
        },
        {
          h: "Common questions",
          faq: [
            { question: "Does a rental lease in Vietnam have to be notarised?", answer: "No, unless both sides want it. It must be in writing (Housing Law No. 27/2023/QH15)." },
            { question: "In what condition should the tenant return the home?", answer: "As it was received, except for natural wear and tear, or as agreed (Civil Code 2015, Article 482). A handover record with photos lets both sides compare." },
            { question: "Who declares a foreign tenant’s temporary residence?", answer: "The owner, their representative or someone they authorise, within 12 hours of the tenant’s arrival. Name the person responsible in the lease." },
          ],
        },
        {
          h: "Note",
          p: [
            "If renting through an intermediary, ask who signs the lease and who holds the deposit. Da Nang Expat Rentals can share a checklist of lease terms for your lawyer to work from.",
            DISCLAIMER.en,
          ],
        },
      ],
    },
  },
  {
    id: "registration-tax",
    updated: "2026-12-22",
    vi: {
      slug: "khai-bao-tam-tru-va-thue-cho-thue-nha",
      title: "Khai báo tạm trú và thuế khi cho người nước ngoài thuê nhà",
      description:
        "Chủ nhà cho người nước ngoài thuê cần lưu ý khai báo tạm trú trong 12 giờ và nghĩa vụ thuế cho thuê nhà (ngưỡng 1 tỷ đồng/năm từ 2026).",
      intro:
        "Hai nghĩa vụ chủ nhà thường bỏ sót là khai báo tạm trú cho khách nước ngoài và kê khai thuế thu nhập từ cho thuê.",
      sections: [
        {
          h: "Tóm tắt",
          p: [
            "Khi cho người nước ngoài thuê nhà, chủ nhà phải khai báo tạm trú trong vòng 12 giờ kể từ khi khách đến và khai doanh thu cho thuê với cơ quan thuế. Từ năm 2026, doanh thu từ 1 tỷ đồng/năm trở xuống không phải nộp thuế GTGT và thuế TNCN (Nghị định 141/2026/NĐ-CP).",
          ],
        },
        {
          h: "Khai báo tạm trú",
          p: [
            "Chủ sở hữu, người đại diện hoặc người được ủy quyền phải khai báo tạm trú cho khách nước ngoài trong vòng 12 giờ kể từ khi họ đến (24 giờ ở vùng sâu, vùng xa). Thông tư 87/2026/TT-BCA áp dụng cho cả nhà và căn hộ cho thuê. Việc khai báo thực hiện trên hệ thống điện tử của Bộ Công an, được tiếp nhận 24/7, hoặc tại công an phường/xã.",
            "Nếu cho thuê qua trung gian, hãy ghi rõ việc ủy quyền trong hợp đồng thuê, hợp đồng quản lý hoặc văn bản riêng — hai bên dễ nghĩ bên kia đã làm. Không khai báo cho một đến ba người nước ngoài có thể bị phạt 3–5 triệu đồng; mức phạt tăng theo số người (Nghị định 282/2025/NĐ-CP).",
          ],
        },
        {
          h: "Thuế cho thuê nhà",
          p: [
            "Từ năm 2026, cá nhân có doanh thu cho thuê từ 1 tỷ đồng/năm trở xuống không phải nộp thuế GTGT và thuế TNCN nhưng vẫn phải khai doanh thu với cơ quan thuế. Nghị định 141/2026/NĐ-CP (ban hành ngày 29/4/2026) đã nâng ngưỡng này từ mức 500 triệu đồng của Nghị định 68/2026/NĐ-CP.",
            "Khi vượt ngưỡng, cách tính được công bố là thuế GTGT 5% trên toàn bộ doanh thu và thuế TNCN 5% trên phần vượt 1 tỷ đồng. Ví dụ, doanh thu 1,2 tỷ đồng/năm tương ứng khoảng 60 triệu đồng thuế GTGT và 10 triệu đồng thuế TNCN. Hãy xác nhận con số của bạn với cơ quan thuế hoặc kế toán.",
          ],
        },
        {
          h: "Nên làm",
          items: [
            "Lưu hợp đồng, chứng từ thanh toán và biên nhận cọc.",
            "Ghi rõ trong hợp đồng ai chịu trách nhiệm khai báo tạm trú.",
            "Hỏi cơ quan thuế về thủ tục kê khai cho thuê tài sản tại địa phương.",
          ],
        },
        {
          h: "Kiểm tra khách thuê trước khi ký",
          items: [
            "Xem hộ chiếu gốc và visa, giấy miễn thị thực hoặc thẻ tạm trú; bạn cũng cần những giấy tờ này để khai báo.",
            "Đối chiếu tên trên hộ chiếu với tên trong hợp đồng và người chuyển tiền.",
            "Hỏi thời gian ở, số người ở và công việc, rồi ghi số người ở vào hợp đồng.",
            "Chỉ coi là đã thanh toán khi tiền vào tài khoản, không dựa vào ảnh chụp chuyển khoản.",
            "Nếu khách chuyển thừa rồi xin hoàn lại phần chênh, hãy chờ ngân hàng xác nhận tiền đã về.",
          ],
        },
        {
          h: "Nguồn",
          links: [
            { label: "Bộ Công an: hệ thống khai báo tạm trú", href: "https://tbltkbtt.bocongan.gov.vn" },
            { label: "Tạp chí Luật sư Việt Nam: Thông tư 87/2026/TT-BCA", href: "https://lsvn.vn/cong-an-xa-se-tiep-nhan-thong-tin-24-7-khai-bao-tam-tru-truc-tuyen-cho-nguoi-nuoc-ngoai-a181466.html" },
            { label: "Tuoi Tre News: mức phạt theo Nghị định 282/2025 (tiếng Anh)", href: "https://news.tuoitre.vn/higher-fines-for-failing-to-declare-foreigners-temporary-residence-in-vietnam-103251226154615714.htm" },
            { label: "Thư Viện Pháp Luật: cách tính thuế cho thuê nhà 2026", href: "https://thuvienphapluat.vn/phap-luat-doanh-nghiep/bai-viet/cach-tinh-thue-cho-thue-nha-2026-va-vi-du-theo-nghi-dinh-141-va-nghi-dinh-68-20963.html" },
          ],
        },
        { h: "Lưu ý", p: [DISCLAIMER.vi] },
      ],
    },
    en: {
      slug: "foreign-tenant-registration-and-rental-tax",
      title: "Registering foreign tenants and rental income tax in Vietnam",
      description:
        "Landlords renting to foreigners should know about the 12-hour temporary residence declaration and rental tax (1 billion ₫/year threshold from 2026).",
      intro:
        "Two obligations landlords often miss: declaring foreign tenants’ temporary residence, and reporting rental income for tax.",
      sections: [
        {
          h: "In short",
          p: [
            "When you rent to a foreigner in Vietnam, you must declare their temporary residence within 12 hours of arrival and report your rental revenue to the tax office. From 2026, revenue of up to 1 billion ₫ a year is not subject to VAT or personal income tax (Decree 141/2026/NĐ-CP).",
          ],
        },
        {
          h: "Temporary residence declaration",
          p: [
            "The owner, their representative or someone they authorise must declare a foreign tenant’s temporary residence within 12 hours of arrival (24 hours in remote areas). Circular 87/2026/TT-BCA covers rented houses and apartments. You file through the Ministry of Public Security’s online system, which receives declarations around the clock, or at the ward or commune police.",
            "If you rent through an intermediary, write the authorisation into the lease, the management contract or a separate document; each side tends to assume the other filed. Failing to declare one to three foreigners can bring a fine of 3–5 million ₫, and the amount rises with the number of people (Decree 282/2025/NĐ-CP).",
          ],
        },
        {
          h: "Rental income tax",
          p: [
            "From 2026, an individual with rental revenue of up to 1 billion ₫ a year owes no VAT or personal income tax on it, but still reports the revenue to the tax office. Decree 141/2026/NĐ-CP, issued on 29 April 2026, raised the threshold from the 500 million ₫ set by Decree 68/2026/NĐ-CP.",
            "Above the threshold, the published method is 5% VAT on all revenue plus 5% personal income tax on the part over 1 billion ₫. For example, 1.2 billion ₫ a year means about 60 million ₫ VAT and 10 million ₫ income tax. Confirm your own figure with the tax office or an accountant.",
          ],
        },
        {
          h: "What to do",
          items: [
            "Keep the lease, payment records and deposit receipts.",
            "State in the lease who is responsible for the residence declaration.",
            "Ask the tax office about the local filing procedure for leased property.",
          ],
        },
        {
          h: "Checks on a tenant before you sign",
          items: [
            "See the original passport and the visa, exemption or residence card; you need them for the declaration anyway.",
            "Match the passport name with the lease and with the person sending the money.",
            "Ask about length of stay, number of occupants and work, and write the number of occupants into the lease.",
            "Treat rent or deposit as paid once it is in your account, not when you receive a screenshot.",
            "If a tenant overpays and asks for the difference back, wait until your bank confirms the money has arrived.",
          ],
        },
        {
          h: "Sources",
          links: [
            { label: "Ministry of Public Security: residence declaration system (Vietnamese)", href: "https://tbltkbtt.bocongan.gov.vn" },
            { label: "Vietnam Lawyers Journal: Circular 87/2026/TT-BCA (Vietnamese)", href: "https://lsvn.vn/cong-an-xa-se-tiep-nhan-thong-tin-24-7-khai-bao-tam-tru-truc-tuyen-cho-nguoi-nuoc-ngoai-a181466.html" },
            { label: "Tuoi Tre News: fines under Decree 282/2025", href: "https://news.tuoitre.vn/higher-fines-for-failing-to-declare-foreigners-temporary-residence-in-vietnam-103251226154615714.htm" },
            { label: "Thu Vien Phap Luat: calculating rental tax in 2026 (Vietnamese)", href: "https://thuvienphapluat.vn/phap-luat-doanh-nghiep/bai-viet/cach-tinh-thue-cho-thue-nha-2026-va-vi-du-theo-nghi-dinh-141-va-nghi-dinh-68-20963.html" },
          ],
        },
        { h: "Note", p: [DISCLAIMER.en] },
      ],
    },
  },
  {
    id: "property-management",
    updated: "2026-12-22",
    vi: {
      slug: "quan-ly-can-ho-cho-thue-da-nang",
      title: "Quản lý căn hộ cho thuê ở Đà Nẵng: chi phí, trách nhiệm chủ nhà và quản lý từ xa",
      description:
        "Phí quản lý căn hộ cho thuê ở Đà Nẵng, nội dung nên có trong hợp đồng quản lý, việc chủ nhà vẫn phải chịu trách nhiệm và cách tự quản lý khi ở xa.",
      intro:
        "Bạn có thể tự quản lý căn nhà cho thuê ở Đà Nẵng, kể cả khi ở xa, hoặc thuê người tại chỗ. Bài này so sánh hai cách, kèm mức phí đã công bố và danh sách nội dung hợp đồng.",
      sections: [
        {
          h: "Tóm tắt",
          p: [
            "Mức phí được công bố cho việc quản lý nhà cho thuê dài hạn ở Đà Nẵng khoảng 8% đến 15% tiền thuê mỗi tháng, và phí tìm khách thường tính riêng. Trước khi thuê ai, hãy ghi rõ phạm vi công việc, phí, hạn mức sửa chữa và cách báo cáo. Chủ nhà vẫn có trách nhiệm bảo đảm khách nước ngoài được khai báo tạm trú và doanh thu cho thuê được khai với cơ quan thuế.",
          ],
        },
        {
          h: "Phí quản lý thường là bao nhiêu",
          p: [
            "Không có mức phí chính thức. Dưới đây là số liệu do các công ty trên thị trường công bố, xem vào tháng 12/2026. Hãy dùng để đánh giá báo giá, không phải như bảng giá.",
          ],
          items: [
            "Cho thuê dài hạn ở Đà Nẵng: 8–10% tiền thuê tháng theo một bài của Danang Homes, 10–15% theo một bài khác.",
            "Cho thuê ngắn hạn ở Đà Nẵng: 20–25% tiền thuê (Danang Homes).",
            "Mức tham khảo cho thuê dài hạn trên cả nước: 6–10% tiền thuê tháng cộng phí tìm khách từ nửa tháng đến một tháng tiền thuê cho mỗi khách mới (Hausive).",
            "Sửa chữa: một số đơn vị cộng thêm 10–15% trên hóa đơn của thợ (Hausive, chủ yếu theo số liệu TP.HCM).",
            "Phí dịch vụ của tòa nhà tách riêng với phí của người quản lý. Hãy hỏi báo giá đang nói đến khoản nào.",
          ],
        },
        {
          h: "Tự quản lý hay thuê người?",
          items: [
            "Tự quản lý hợp khi bạn ở gần, có một hoặc hai căn cho thuê dài hạn và trả lời khách được trong ngày.",
            "Thuê người hợp khi bạn ở xa, cho thuê ngắn hạn, có nhiều căn, hoặc không có ai tại chỗ để mở cửa cho thợ.",
            "Cách ở giữa: tìm khách qua môi giới hoặc dịch vụ kết nối, rồi trả công cho một người tin cậy tại chỗ khi cần sửa chữa, kiểm tra.",
            "So sánh theo chi phí cả năm, gồm phí tìm khách, phần cộng thêm khi sửa chữa và phí tối thiểu, không chỉ theo phần trăm mỗi tháng.",
          ],
        },
        {
          h: "Câu nên hỏi người quản lý",
          items: [
            "Bao gồm việc gì: tìm khách, dẫn xem nhà, thu tiền thuê, sửa chữa, kiểm tra nhà, khai báo tạm trú, nhận lại nhà?",
            "Anh/chị kiểm tra danh tính khách thế nào, và tôi có được xem giấy tờ không?",
            "Được chi bao nhiêu cho một lần sửa mà không cần hỏi tôi, và tôi có nhận hóa đơn của thợ không?",
            "Bao lâu báo cáo một lần, và cho tôi xem mẫu báo cáo thu chi được không?",
            "Tiền thuê và tiền cọc vào tài khoản của ai, khi nào chuyển cho tôi?",
            "Tôi có thể nói chuyện với hai chủ nhà đang được anh/chị quản lý không?",
            "Mỗi bên chấm dứt hợp đồng thế nào, và bàn giao chìa khóa, giấy tờ, tiền cọc ra sao?",
          ],
        },
        {
          h: "Nội dung nên có trong hợp đồng quản lý",
          items: [
            "Danh sách công việc đầy đủ và những việc không bao gồm.",
            "Mức phí, tính trên khoản nào, và mọi khoản thu thêm.",
            "Hạn mức chi sửa chữa, thời gian phản hồi và người liên hệ khi khẩn cấp.",
            "Ủy quyền bằng văn bản cho những việc làm thay bạn, như ký hợp đồng thuê hoặc khai báo tạm trú.",
            "Báo cáo hằng tháng: tiền thuê đã thu, chi phí, hóa đơn, việc sửa chữa còn dang dở.",
            "Ai giữ tiền cọc và cách thống nhất các khoản khấu trừ.",
            "Thời gian báo trước và các bước bàn giao.",
          ],
        },
        {
          h: "Những việc chủ nhà vẫn chịu trách nhiệm",
          p: [
            "Thuê người quản lý là giao việc, vì vậy hãy ghi rõ ai làm việc gì và kiểm tra việc đó đã được làm.",
          ],
          items: [
            "Tạm trú: khách nước ngoài phải được khai báo trong 12 giờ kể từ khi đến. Thông tư 87/2026/TT-BCA áp dụng cho cả căn hộ cho thuê và cho phép chủ nhà ủy quyền, nên hãy ghi tên người đó bằng văn bản.",
            "Thuế: doanh thu cho thuê phải khai với cơ quan thuế. Từ 2026, doanh thu đến 1 tỷ đồng/năm không phải nộp thuế GTGT và TNCN (Nghị định 141/2026/NĐ-CP).",
            "Hợp đồng thuê: phải lập thành văn bản (Luật Nhà ở số 27/2023/QH15).",
            "Tình trạng nhà: bàn giao đúng thỏa thuận và sửa những hư hỏng lớn không do khách gây ra (Bộ luật Dân sự 2015).",
          ],
        },
        {
          h: "Cách quản lý nhà cho thuê khi ở xa",
          items: [
            "Chọn một người tại chỗ giữ chìa khóa và có ủy quyền bằng văn bản, cùng một người dự phòng.",
            "Thống nhất một kênh nhận yêu cầu sửa chữa, mỗi yêu cầu kèm ảnh hoặc video ngắn.",
            "Xếp theo mức độ gấp: nước, điện, khóa cửa xử lý trong ngày; việc khác theo lịch đã thống nhất.",
            "Có sẵn danh sách thợ nước, thợ điện, thợ máy lạnh kèm giá thường gặp.",
            "Ghi lại tình trạng nhà bằng ảnh, video có ngày và chỉ số công tơ trước và sau mỗi lần cho thuê. Hai bên cùng ký; đây là căn cứ để tính tiền cọc.",
            "Nhận tiền thuê vào tài khoản do bạn kiểm soát và kiểm tra vào cùng một ngày mỗi tháng.",
            "Lưu hợp đồng, giấy ủy quyền, xác nhận tạm trú và hóa đơn trong một thư mục chung.",
          ],
        },
        {
          h: "Da Nang Expat Rentals giúp ở khâu nào",
          p: [
            "Da Nang Expat Rentals giới thiệu khách nước ngoài cho chủ nhà và môi giới, đến khi ký hợp đồng thuê. Bạn đăng nhà trong Partner Studio và tự quyết định cho ai thuê. Sau khi ký, việc quản lý hằng ngày do bạn hoặc người quản lý bạn chọn thực hiện.",
          ],
        },
        {
          h: "Câu hỏi thường gặp",
          faq: [
            { question: "Phí quản lý căn hộ cho thuê ở Đà Nẵng là bao nhiêu?", answer: "Các mức được công bố cho thuê dài hạn khoảng 8% đến 15% tiền thuê tháng, ngắn hạn 20–25%. Phí tìm khách thường tính riêng, từ nửa tháng đến một tháng tiền thuê. Hãy xin báo giá chi tiết cho căn của bạn." },
            { question: "Tôi ở nước ngoài có tự quản lý căn hộ ở Đà Nẵng được không?", answer: "Được, nếu có người tại chỗ giữ chìa khóa, gặp thợ và làm việc theo ủy quyền bằng văn bản của bạn. Hãy ghi rõ ai khai báo tạm trú cho khách, vì thời hạn là 12 giờ kể từ khi khách đến." },
            { question: "Da Nang Expat Rentals có quản lý nhà không?", answer: "Da Nang Expat Rentals tìm và giới thiệu khách nước ngoài, đến khi ký hợp đồng thuê. Việc sửa chữa, thu tiền thuê và kiểm tra nhà sau đó do chủ nhà hoặc người quản lý họ thuê đảm nhận." },
            { question: "Vì sao nên kiểm tra nhà trước và sau hợp đồng?", answer: "Biên bản có chữ ký, ảnh có ngày và chỉ số công tơ cho thấy điều gì đã thay đổi trong thời gian thuê. Nhờ đó hai bên phân biệt hao mòn thông thường với hư hỏng và thống nhất việc hoàn cọc." },
          ],
        },
        {
          h: "Nguồn",
          links: [
            { label: "Danang Homes: lợi suất cho thuê và chi phí quản lý (tiếng Anh)", href: "https://danang.homes/blog/property-investment-in-da-nang-what-foreign-condo" },
            { label: "Danang Homes: phí quản lý căn hộ (tiếng Anh)", href: "https://danang.homes/blog/condo-management-fees-in-da-nang-what-foreign" },
            { label: "Hausive: phí quản lý bất động sản ở Việt Nam (tiếng Anh)", href: "https://www.hausive.com/blog/property-management-fees-vietnam/" },
            { label: "Tạp chí Luật sư Việt Nam: Thông tư 87/2026/TT-BCA", href: "https://lsvn.vn/cong-an-xa-se-tiep-nhan-thong-tin-24-7-khai-bao-tam-tru-truc-tuyen-cho-nguoi-nuoc-ngoai-a181466.html" },
            { label: "Thư Viện Pháp Luật: thuế cho thuê nhà 2026", href: "https://thuvienphapluat.vn/phap-luat-doanh-nghiep/bai-viet/cach-tinh-thue-cho-thue-nha-2026-va-vi-du-theo-nghi-dinh-141-va-nghi-dinh-68-20963.html" },
          ],
        },
        { h: "Lưu ý", p: [DISCLAIMER.vi] },
      ],
    },
    en: {
      slug: "property-management-in-da-nang",
      title: "Property management in Da Nang: fees, owner duties and renting out from abroad",
      description:
        "What property managers in Da Nang charge, what to put in the contract, which duties stay with the owner, and how to run a rental yourself from abroad.",
      intro:
        "You can manage a Da Nang rental yourself, even from abroad, or pay someone local to do it. This guide compares the two, with published fees and a checklist for the contract.",
      sections: [
        {
          h: "In short",
          p: [
            "Published fees for managing a long-term rental in Da Nang range from about 8% to 15% of monthly rent, and finding a tenant is often charged separately. Before you hire anyone, get the scope, fees, repair limit and reporting in writing. The owner remains responsible for making sure a foreign tenant’s residence is declared and rental income is reported.",
          ],
        },
        {
          h: "What property managers charge",
          p: [
            "There is no official rate. These are figures published by companies in the market, read in December 2026, so use them to judge a quote rather than as a price list.",
          ],
          items: [
            "Long-term rental in Da Nang: 8–10% of monthly rent in one Danang Homes article, 10–15% in another.",
            "Short-term rental in Da Nang: 20–25% of rent (Danang Homes).",
            "Vietnam-wide long-term benchmark: 6–10% of monthly rent plus a placement fee of half to one month’s rent for each new tenant (Hausive).",
            "Repairs: some managers add 10–15% to contractor invoices (Hausive, based mainly on Ho Chi Minh City).",
            "The building’s own service fee is separate from the manager’s fee. Ask which of the two a quote covers.",
          ],
        },
        {
          h: "Manage it yourself or hire someone?",
          items: [
            "Self-managing suits you if you live nearby, have one or two units on long leases, and can answer tenants within a day.",
            "Hiring suits you if you live abroad, rent short-term, have several units, or have nobody local who can open the door to a plumber.",
            "A middle route: find the tenant through an agent or a matching service, then pay a trusted local person for repairs and inspections as they come up.",
            "Compare on cost per year, including placement, repair mark-ups and minimum fees, not on the monthly percentage alone.",
          ],
        },
        {
          h: "Questions to ask a property manager",
          items: [
            "Which tasks are included: finding tenants, viewings, rent collection, repairs, inspections, residence declaration, move-out?",
            "How do you check a tenant’s identity, and will I see the documents?",
            "What can you spend on a repair without asking me, and do I get the contractor’s invoice?",
            "How often do you report, and can I see a sample income and expense statement?",
            "Whose account receives the rent and the deposit, and when is it passed on to me?",
            "Can I speak to two owners whose homes you manage now?",
            "How does either of us end the contract, and how are keys, documents and deposits handed back?",
          ],
        },
        {
          h: "What to put in the management contract",
          items: [
            "The full list of tasks, and what is excluded.",
            "The fee, what it is calculated on, and every extra charge.",
            "A spending limit for repairs, response times, and who to call in an emergency.",
            "Written authorisation for anything done in your name, such as signing leases or declaring residence.",
            "A monthly report with rent received, costs, invoices and open repairs.",
            "Who holds the deposit and how deductions are agreed.",
            "Notice period and handover steps.",
          ],
        },
        {
          h: "Duties that stay with the owner",
          p: [
            "Hiring a manager moves the work, so write down who does each task and check that it happens.",
          ],
          items: [
            "Residence: a foreign tenant must be declared within 12 hours of arrival. Circular 87/2026/TT-BCA covers rented apartments and lets the owner authorise someone else, so name that person in writing.",
            "Tax: rental revenue is reported to the tax office. Up to 1 billion ₫ a year, no VAT or personal income tax is due from 2026 (Decree 141/2026/NĐ-CP).",
            "Lease: it must be in writing (Housing Law No. 27/2023/QH15).",
            "Condition: hand over the home as agreed and carry out major repairs the tenant didn’t cause (Civil Code 2015).",
          ],
        },
        {
          h: "How to run a rental from abroad",
          items: [
            "Choose one local contact with keys and written authority to act, and one backup.",
            "Agree one channel for repair requests, and ask for a photo or short video with each one.",
            "Sort requests by urgency: water, electricity and locks the same day; everything else on an agreed schedule.",
            "Keep a list of a plumber, an electrician and an air-conditioning technician, with typical prices.",
            "Record the home’s condition with dated photos, video and meter readings before and after every tenancy. Both sides sign the record; it is what settles deposit questions.",
            "Have rent paid to an account you control, and check it on the same date each month.",
            "Keep the lease, authorisations, residence confirmations and invoices in one shared folder.",
          ],
        },
        {
          h: "Where Da Nang Expat Rentals fits in",
          p: [
            "Da Nang Expat Rentals introduces foreign renters to owners and agents, up to the signing of the lease. You list your home in Partner Studio and decide who to rent to. After signing, day-to-day management is done by you or the manager you choose.",
          ],
        },
        {
          h: "Common questions",
          faq: [
            { question: "How much does property management cost in Da Nang?", answer: "Published figures for long-term rentals range from about 8% to 15% of monthly rent, and 20–25% for short-term rentals. Finding a tenant is often charged separately, at half to one month’s rent. Ask for an itemised quote for your own unit." },
            { question: "Can I manage a Da Nang apartment while living abroad?", answer: "Yes, if someone local can hold keys, meet tradespeople and act with your written authorisation. Agree in writing who declares tenants’ residence, because the deadline is 12 hours after arrival." },
            { question: "Does Da Nang Expat Rentals manage properties?", answer: "Da Nang Expat Rentals finds and introduces foreign renters, up to the signing of the lease. Repairs, rent collection and inspections after that are handled by the owner or a manager they hire." },
            { question: "Why inspect the property before and after a lease?", answer: "A signed record with dated photos and meter readings shows what changed during the tenancy. It lets both sides separate normal wear from damage and agree the deposit refund." },
          ],
        },
        {
          h: "Sources",
          links: [
            { label: "Danang Homes: rental returns and management costs", href: "https://danang.homes/blog/property-investment-in-da-nang-what-foreign-condo" },
            { label: "Danang Homes: condo management fees", href: "https://danang.homes/blog/condo-management-fees-in-da-nang-what-foreign" },
            { label: "Hausive: property management fees in Vietnam", href: "https://www.hausive.com/blog/property-management-fees-vietnam/" },
            { label: "Vietnam Lawyers Journal: Circular 87/2026/TT-BCA (Vietnamese)", href: "https://lsvn.vn/cong-an-xa-se-tiep-nhan-thong-tin-24-7-khai-bao-tam-tru-truc-tuyen-cho-nguoi-nuoc-ngoai-a181466.html" },
            { label: "Thu Vien Phap Luat: rental tax in 2026 (Vietnamese)", href: "https://thuvienphapluat.vn/phap-luat-doanh-nghiep/bai-viet/cach-tinh-thue-cho-thue-nha-2026-va-vi-du-theo-nghi-dinh-141-va-nghi-dinh-68-20963.html" },
          ],
        },
        { h: "Note", p: [DISCLAIMER.en] },
      ],
    },
  },
  {
    id: "glossary",
    updated: "2026-12-06",
    vi: {
      slug: "tu-vung-thue-nha-viet-anh",
      title: "Từ vựng thuê nhà song ngữ Việt – Anh dành cho chủ nhà",
      description:
        "Bảng từ vựng thuê nhà Việt – Anh: tiền cọc, hợp đồng, phí quản lý, bàn giao… giúp chủ nhà trao đổi với khách nước ngoài dễ hơn.",
      intro: "Các từ thường dùng khi trao đổi với khách nước ngoài. Dùng để viết tin đăng và nhắn tin.",
      sections: [
        {
          h: "Từ vựng",
          items: [
            "Tiền cọc — Security deposit",
            "Hợp đồng thuê nhà — Lease / rental agreement",
            "Giá thuê mỗi tháng — Monthly rent",
            "Phí quản lý — Management / service fee",
            "Tiền điện, tiền nước — Electricity, water bills",
            "Đã bao gồm / chưa bao gồm — Included / not included",
            "Nội thất đầy đủ — Fully furnished",
            "Không nội thất — Unfurnished",
            "Thời gian thuê tối thiểu — Minimum lease term",
            "Ngày dọn vào — Move-in date",
            "Biên bản bàn giao — Handover record",
            "Khai báo tạm trú — Temporary residence declaration",
            "Căn hộ studio / 1 phòng ngủ — Studio / 1-bedroom",
            "Hướng biển — Sea view",
            "Chỗ để xe máy / ô tô — Motorbike / car parking",
            "Cho phép nuôi thú cưng — Pet friendly",
          ],
        },
      ],
    },
    en: {
      slug: "vietnamese-english-rental-glossary",
      title: "Vietnamese–English rental glossary for landlords",
      description:
        "A bilingual glossary of rental terms: deposit, lease, management fee, handover and more, to talk with foreign tenants.",
      intro: "Terms you will use when writing listings and messaging foreign tenants.",
      sections: [
        {
          h: "Glossary",
          items: [
            "Security deposit — Tiền cọc",
            "Lease / rental agreement — Hợp đồng thuê nhà",
            "Monthly rent — Giá thuê mỗi tháng",
            "Management / service fee — Phí quản lý",
            "Electricity, water bills — Tiền điện, tiền nước",
            "Included / not included — Đã bao gồm / chưa bao gồm",
            "Fully furnished — Nội thất đầy đủ",
            "Unfurnished — Không nội thất",
            "Minimum lease term — Thời gian thuê tối thiểu",
            "Move-in date — Ngày dọn vào",
            "Handover record — Biên bản bàn giao",
            "Temporary residence declaration — Khai báo tạm trú",
            "Studio / 1-bedroom — Căn hộ studio / 1 phòng ngủ",
            "Sea view — Hướng biển",
            "Motorbike / car parking — Chỗ để xe máy / ô tô",
            "Pet friendly — Cho phép nuôi thú cưng",
          ],
        },
      ],
    },
  },
];

export function findGuide(locale: Locale, slug: string): Guide | undefined {
  return GUIDES.find((g) => g[locale].slug === slug);
}

type FaqItem = { question: string; answer: string };

export const OWNER_FAQS: Record<Locale, FaqItem[]> = {
  vi: [
    {
      question: "Tôi muốn cho thuê căn hộ ở Đà Nẵng cho người nước ngoài thì bắt đầu thế nào?",
      answer:
        "Điền form đăng ký đối tác hoặc nhắn WhatsApp với vài thông tin về căn nhà (khu vực, số phòng ngủ, diện tích, giá mong muốn). Chúng tôi trao đổi ngắn, kiểm tra xem có phù hợp không, sau đó hướng dẫn đăng tin trong Partner Studio.",
    },
    {
      question: "Tôi nên cho thuê giá bao nhiêu?",
      answer:
        "Dùng công cụ định giá miễn phí của chúng tôi: chọn khu vực, số phòng ngủ và diện tích để xem mức giá thấp – trung bình – cao dựa trên các tin đang đăng cùng khu, kèm các căn tương đương để so sánh.",
    },
    {
      question: "Tôi đang cân nhắc bán nhà. Các bạn có giúp bán không?",
      answer:
        "Chúng tôi chuyên về cho thuê và không môi giới mua bán. Bạn có thể dùng công cụ để so sánh lợi suất cho thuê với giá trị căn nhà, rồi quyết định bán hay giữ lại để cho thuê.",
    },
    {
      question: "Khách thuê của các bạn là ai?",
      answer:
        "Chủ yếu là người nước ngoài, remote worker và gia đình expat tìm chỗ ở Đà Nẵng từ vài tháng đến một năm hoặc hơn. Họ thường đã biết ngân sách và thời gian dọn vào.",
    },
    {
      question: "Tôi không nói được tiếng Anh. Có sao không?",
      answer:
        "Không sao. Chúng tôi trao đổi bằng tiếng Việt với bạn và hỗ trợ giao tiếp bằng tiếng Anh với khách. Bạn có thể liên hệ bằng tiếng Việt qua form hoặc WhatsApp.",
    },
    {
      question: "Chi phí hợp tác là bao nhiêu?",
      answer:
        "Đăng ký tìm hiểu là miễn phí và không ràng buộc. Điều khoản hợp tác cụ thể sẽ được trao đổi rõ ràng với bạn trước khi bắt đầu, nên bạn luôn biết trước mình đồng ý điều gì.",
    },
    {
      question: "Chủ nhà có cần khai báo tạm trú cho khách nước ngoài không?",
      answer:
        "Có. Người trực tiếp cho người nước ngoài ở có trách nhiệm khai báo tạm trú trong 12 giờ. Xem hướng dẫn chi tiết và lưu ý tại bài viết của chúng tôi, và xác nhận với công an địa phương.",
    },
    {
      question: "Cho thuê nhà có phải nộp thuế không?",
      answer:
        "Từ 2026, doanh thu cho thuê từ 1 tỷ đồng/năm trở xuống không phải nộp thuế GTGT và TNCN nhưng vẫn phải khai doanh thu; vượt ngưỡng phải kê khai nộp thuế (Nghị định 141/2026/NĐ-CP). Hãy xác nhận với cơ quan thuế vì quy định thay đổi.",
    },
  ],
  en: [
    {
      question: "How do I start renting my Da Nang apartment to foreigners?",
      answer:
        "Fill in the partner application or message us on WhatsApp with a few details (area, bedrooms, size, target rent). We have a short chat to check the fit, then guide you to list in Partner Studio.",
    },
    {
      question: "How much should I charge for rent?",
      answer:
        "Use our free price calculator: pick the area, bedrooms and size to see low, typical and high rents from live listings in the same area, with comparable homes.",
    },
    {
      question: "I’m thinking about selling. Do you help with sales?",
      answer:
        "We focus on rentals and do not broker sales. You can compare the rental yield with your property’s value in the calculator, then decide whether to sell or keep it as a rental.",
    },
    {
      question: "Who are your tenants?",
      answer:
        "Mostly foreign residents, remote workers and expat families looking for a place in Da Nang for a few months to a year or more. They usually know their budget and move-in date.",
    },
    {
      question: "I don’t speak English. Is that a problem?",
      answer:
        "No. We talk to you in Vietnamese and handle the English communication with tenants. You can contact us in Vietnamese via the form or WhatsApp.",
    },
    {
      question: "What does it cost to work with you?",
      answer:
        "Applying to find out more is free and non-binding. The specific terms are discussed openly with you before we start, so you always know what you agree to.",
    },
    {
      question: "Do landlords have to register foreign tenants?",
      answer:
        "Yes. Whoever directly lets a foreigner stay must declare their temporary residence within 12 hours. See our guide for details and confirm with local police.",
    },
    {
      question: "Is rental income taxable?",
      answer:
        "From 2026, rental revenue up to 1 billion ₫/year is not subject to VAT and personal income tax but must still be reported; above that you must file and pay (Decree 141/2026/NĐ-CP). Confirm with the tax office as rules change.",
    },
  ],
};

export const STEPS: Record<Locale, { title: string; body: string }[]> = {
  vi: [
    { title: "Cho chúng tôi biết về căn nhà", body: "Điền form ngắn hoặc nhắn WhatsApp: nhà ở khu nào, mấy phòng ngủ, rộng bao nhiêu, bạn mong cho thuê giá thế nào." },
    { title: "Trao đổi nhanh", body: "Chúng tôi xem nhà có hợp với khách nước ngoài không, góp ý về giá, ảnh và nội thất để dễ cho thuê hơn." },
    { title: "Lên tin bằng tiếng Anh", body: "Nhà của bạn xuất hiện trên website với ảnh đẹp và thông tin rõ ràng, đăng qua Partner Studio." },
    { title: "Chúng tôi dẫn khách đến", body: "Khách đã rõ ngân sách và thời gian được giới thiệu cho bạn. Có thể xem nhà trực tiếp hoặc qua video." },
    { title: "Bạn quyết định và ký hợp đồng", body: "Cho thuê hay không là quyền của bạn. Chúng tôi hỗ trợ trao đổi với khách và gợi ý các điều khoản để hợp đồng rõ ràng." },
  ],
  en: [
    { title: "Get in touch", body: "Fill in the form or message us on WhatsApp: area, bedrooms, size, target rent." },
    { title: "Short conversation", body: "We check the fit for foreign tenants and give feedback on price, photos and furnishing." },
    { title: "Listing", body: "Your place goes live on the site in English with clear photos and details, via Partner Studio." },
    { title: "Renter introductions", body: "We introduce renters who already know their budget and timing, and arrange viewings in person or by video." },
    { title: "Lease", body: "You decide whether to rent. We help with communication and suggested terms so the lease is clear." },
  ],
};

export const UI = {
  vi: {
    langName: "Tiếng Việt",
    hubTitle: "Cho thuê căn hộ, nhà ở Đà Nẵng cho người nước ngoài",
    hubSubtitle:
      "Nhà đang để trống, hay bạn còn phân vân giữa cho thuê và bán? Chúng tôi giúp bạn tìm mức giá hợp lý, làm tin đăng đẹp và đưa nhà đến đúng người nước ngoài đang cần thuê.",
    cta: "Đăng ký cho thuê",
    ctaWhatsApp: "Nhắn WhatsApp",
    ctaCalc: "Xem giá thuê hợp lý cho nhà bạn",
    tools: "Công cụ & tài liệu miễn phí",
    toolsCalcTitle: "Nhà tôi nên cho thuê bao nhiêu?",
    toolsCalcBody: "Chọn khu vực, số phòng ngủ, diện tích — xem ngay mức giá thuê đang có trên thị trường và những căn tương tự để so sánh.",
    toolsPricesTitle: "Giá thuê từng khu vực",
    toolsPricesBody: "Mỗi khu ở Đà Nẵng và Hội An đang cho thuê khoảng bao nhiêu, tính từ các tin đang đăng thật.",
    guidesTitle: "Cẩm nang cho chủ nhà",
    allGuides: "Xem tất cả cẩm nang",
    stepsTitle: "Hợp tác với chúng tôi diễn ra thế nào?",
    whyTitle: "Vì sao chủ nhà chọn đăng cùng chúng tôi",
    why: [
      "Khách là người nước ngoài thật sự đang cần thuê — remote worker, gia đình expat — thường đã chốt ngân sách và ngày dọn vào.",
      "Tin đăng viết bằng tiếng Anh, ảnh rõ, thông tin đầy đủ, dễ được tìm thấy trên Google và các trợ lý AI.",
      "Bạn cứ trao đổi bằng tiếng Việt. Phần nói chuyện với khách bằng tiếng Anh để chúng tôi lo.",
      "Không ép buộc gì cả. Chỉ cần một cuộc trò chuyện ngắn để xem căn nhà có hợp với khách nước ngoài không.",
    ],
    faqTitle: "Chủ nhà hay hỏi",
    finalTitle: "Sẵn sàng cho căn nhà của bạn có người thuê?",
    finalBody: "Điền form khoảng hai phút, hoặc nhắn thẳng cho chúng tôi. Nếu hợp, chúng tôi sẽ liên hệ lại sớm.",
    switchTo: "English",
    breadcrumbHome: "Trang chủ",
    hubCrumb: "Dành cho chủ nhà",
    guidesCrumb: "Cẩm nang",
    guidesIndexTitle: "Cẩm nang cho chủ nhà cho thuê ở Đà Nẵng",
    guidesIndexSub: "Từ cách định giá, chuẩn bị nhà, soạn hợp đồng đến khai báo tạm trú và thuế — viết bằng tiếng Việt, dễ làm theo.",
    author: "Tác giả",
    lastReviewed: "Cập nhật",
    readNext: "Đọc tiếp",
    calcCtaBox: "Bạn đang băn khoăn nhà mình nên cho thuê bao nhiêu?",
    calcTitle: "Định giá cho thuê căn hộ, nhà ở Đà Nẵng",
    calcSubtitle: "Nhập vài thông tin về căn nhà. Chúng tôi so với các căn đang cho thuê cùng khu, cùng số phòng ngủ để gợi ý mức giá.",
    pricesIndexTitle: "Giá thuê căn hộ từng khu vực ở Đà Nẵng và Hội An",
    pricesIndexSub: "Mặt bằng giá thuê hiện tại theo số phòng ngủ, tính từ các tin đang đăng.",
    areaPriceTitle: (a: string) => `Giá thuê căn hộ khu ${a}`,
    areaPriceSub: (a: string) => `Khu ${a} đang cho thuê căn hộ, nhà ở khoảng bao nhiêu một tháng? Số liệu theo số phòng ngủ, lấy từ các tin đang đăng.`,
    bedroomsLabel: (b: number) => (b === 0 ? "Studio" : `${b} phòng ngủ`),
    perMonth: "/tháng",
    listings: "tin",
    low: "Thấp",
    typical: "Phổ biến",
    high: "Cao",
    method:
      "Đây là giá chào trên các tin đang đăng (mức giữa và khoảng 25%–75% số tin), không phải giá chốt hợp đồng. Hãy dùng như mốc tham khảo.",
  },
  en: {
    langName: "English",
    hubTitle: "Rent out your Da Nang apartment or house to foreign tenants",
    hubSubtitle:
      "Own a home in Da Nang and thinking of renting it out or selling? We help you price it, prepare the listing and connect you with foreign renters who are looking.",
    cta: "Apply to list",
    ctaWhatsApp: "Message on WhatsApp",
    ctaCalc: "Free rent price calculator",
    tools: "Free tools & materials",
    toolsCalcTitle: "Rent price calculator",
    toolsCalcBody: "Enter area, bedrooms and size to see a fair rent, compared with live listings.",
    toolsPricesTitle: "Rent prices by area",
    toolsPricesBody: "Current rent levels in each Da Nang and Hoi An area, from live listings.",
    guidesTitle: "Guides for landlords",
    allGuides: "All guides",
    stepsTitle: "How working with us works",
    whyTitle: "Why owners choose us",
    why: [
      "Real foreign renters: remote workers, expats and families who know their budget and timing.",
      "English listings with clear photos and details, visible on Google and AI assistants.",
      "You work in Vietnamese; we handle the English communication with tenants.",
      "No hard sell, no lock-in: a short conversation to see if it’s a fit.",
    ],
    faqTitle: "Landlord FAQ",
    finalTitle: "Ready to rent out your place?",
    finalBody: "It takes about two minutes. We reply if it’s a fit.",
    switchTo: "Tiếng Việt",
    breadcrumbHome: "Home",
    hubCrumb: "For landlords",
    guidesCrumb: "Guides",
    guidesIndexTitle: "Guides for landlords renting out in Da Nang",
    guidesIndexSub: "Pricing, preparing your place, leases, registration and tax.",
    author: "Author",
    lastReviewed: "Updated",
    readNext: "Read next",
    calcCtaBox: "Want to know what your place should rent for?",
    calcTitle: "Da Nang rent price calculator for landlords",
    calcSubtitle: "Compare with live listings in the same area, bedrooms and size.",
    pricesIndexTitle: "Rental prices by area in Da Nang & Hoi An",
    pricesIndexSub: "Current rent levels by bedroom count, from live listings.",
    areaPriceTitle: (a: string) => `Apartment rent prices in ${a}`,
    areaPriceSub: (a: string) => `Rent for apartments and homes in ${a} by bedroom count, from current listings on our site.`,
    bedroomsLabel: (b: number) => (b === 0 ? "Studio" : `${b} bedroom${b > 1 ? "s" : ""}`),
    perMonth: "/month",
    listings: "listings",
    low: "Low",
    typical: "Typical",
    high: "High",
    method:
      "Figures are asking prices of listings currently on our site (median and 25th–75th percentile), not signed rents. Use as a reference.",
  },
} as const;

/** Path of the other-language twin for a landlord page, or null if it isn't one. */
export function twinPath(pathname: string): { to: Locale; href: string } | null {
  const from: Locale | null = pathname.startsWith("/chu-nha") ? "vi" : pathname.startsWith("/landlords") ? "en" : null;
  if (!from) return null;
  const to: Locale = from === "vi" ? "en" : "vi";
  const clean = pathname.replace(/\/$/, "");
  if (clean === BASE[from]) return { to, href: BASE[to] };
  if (clean === "/chu-nha/dang-ky") return { to, href: "/partners/apply" };
  if (clean === PATHS[from].calc) return { to, href: PATHS[to].calc };
  if (clean === PATHS[from].guides) return { to, href: PATHS[to].guides };
  if (clean === PATHS[from].requests) return { to, href: PATHS[to].requests };
  if (clean === PATHS[from].prices) return { to, href: PATHS[to].prices };
  if (clean.startsWith(`${PATHS[from].prices}/`)) return { to, href: `${PATHS[to].prices}/${clean.split("/").pop()}` };
  if (clean.startsWith(`${PATHS[from].guides}/`)) {
    const g = findGuide(from, clean.split("/").pop() ?? "");
    if (g) return { to, href: guidePath(g, to) };
  }
  return { to, href: BASE[to] };
}
