export type Locale = "vi" | "en";

export type GuideSection = { h: string; p?: string[]; items?: string[] };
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
  vi: { guides: "/chu-nha/huong-dan", calc: "/chu-nha/dinh-gia-cho-thue", prices: "/chu-nha/gia-thue" },
  en: { guides: "/landlords/guides", calc: "/landlords/rent-price-calculator", prices: "/landlords/rent-prices" },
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
    updated: "2026-12-06",
    vi: {
      slug: "cach-dinh-gia-cho-thue-can-ho",
      title: "Cách định giá cho thuê căn hộ ở Đà Nẵng cho khách nước ngoài",
      description:
        "Định giá cho thuê đúng giúp cho thuê nhanh và giá tốt: so sánh tin cùng khu, cùng số phòng ngủ và diện tích, rồi điều chỉnh theo nội thất.",
      intro:
        "Giá quá cao thì bỏ trống, quá thấp thì mất tiền mỗi tháng. Cách đáng tin nhất là so sánh với các tin đang cho thuê thật cùng khu vực.",
      sections: [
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
            "Khách nước ngoài thường thuê từ 3–12 tháng. Hợp đồng dài hạn (12 tháng trở lên) nên có giá tốt hơn một chút vì bạn giảm thời gian bỏ trống. Thuê ngắn hạn có thể tính cao hơn nhưng tốn công quản lý hơn.",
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
            "Foreign tenants usually stay 3–12 months. Leases of 12 months or more can be priced slightly lower since you avoid vacancy. Shorter stays can charge more but need more management.",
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
    updated: "2026-12-06",
    vi: {
      slug: "hop-dong-thue-nha-cho-nguoi-nuoc-ngoai",
      title: "Hợp đồng thuê nhà với người nước ngoài: những điều khoản cần có",
      description:
        "Các điều khoản chính khi cho người nước ngoài thuê nhà ở Đà Nẵng: tiền cọc, thời hạn, thanh toán, bàn giao, chấm dứt hợp đồng và ngôn ngữ.",
      intro:
        "Hợp đồng rõ ràng bảo vệ cả hai bên và tránh tranh chấp. Dưới đây là các điều khoản nên có. Hãy nhờ luật sư rà soát bản cuối cùng.",
      sections: [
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
          h: "Lưu ý",
          p: [
            "Nếu cho thuê qua trung gian, hãy hỏi rõ ai ký hợp đồng và ai nhận tiền cọc. Chúng tôi sẵn sàng chia sẻ mẫu danh sách điều khoản để bạn trao đổi với luật sư.",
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
          h: "Note",
          p: [
            "If renting through an intermediary, ask who signs the lease and who holds the deposit. We can share a checklist of terms for your lawyer to work from.",
            DISCLAIMER.en,
          ],
        },
      ],
    },
  },
  {
    id: "registration-tax",
    updated: "2026-12-06",
    vi: {
      slug: "khai-bao-tam-tru-va-thue-cho-thue-nha",
      title: "Khai báo tạm trú và thuế khi cho người nước ngoài thuê nhà",
      description:
        "Chủ nhà cho người nước ngoài thuê cần lưu ý khai báo tạm trú trong 12 giờ và nghĩa vụ thuế cho thuê nhà (ngưỡng 500 triệu đồng/năm từ 2026).",
      intro:
        "Hai nghĩa vụ chủ nhà thường bỏ sót là khai báo tạm trú cho khách nước ngoài và kê khai thuế thu nhập từ cho thuê.",
      sections: [
        {
          h: "Khai báo tạm trú",
          p: [
            "Theo các nguồn pháp lý chúng tôi tham khảo, người trực tiếp cho người nước ngoài ở (bao gồm chủ nhà cho thuê) có trách nhiệm khai báo tạm trú trong vòng 12 giờ kể từ khi họ đến. Việc khai báo thực hiện qua hệ thống khai báo tạm trú điện tử của Bộ Công an hoặc tại công an phường/xã.",
            "Nếu cho thuê qua trung gian, hãy thống nhất rõ ai khai báo — hai bên dễ nghĩ bên kia đã làm. Không khai báo có thể bị xử phạt hành chính.",
          ],
        },
        {
          h: "Thuế cho thuê nhà",
          p: [
            "Theo các thông tin đã công bố, từ năm 2026 ngưỡng doanh thu cho thuê nhà được nâng lên 500 triệu đồng/năm: doanh thu từ mức này trở xuống không phải nộp thuế GTGT và thuế TNCN nhưng vẫn cần thông báo doanh thu với cơ quan thuế. Khi vượt ngưỡng, bạn phải kê khai và nộp thuế theo quy định (Nghị định 68/2026/NĐ-CP).",
            "Các nguồn hiện chưa thống nhất hoàn toàn về cách tính khi vượt ngưỡng, vì vậy hãy hỏi chi cục thuế hoặc kế toán để biết con số chính xác cho trường hợp của bạn.",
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
        { h: "Lưu ý", p: [DISCLAIMER.vi] },
      ],
    },
    en: {
      slug: "foreign-tenant-registration-and-rental-tax",
      title: "Registering foreign tenants and rental income tax in Vietnam",
      description:
        "Landlords renting to foreigners should know about the 12-hour temporary residence declaration and rental tax (500 million ₫/year threshold from 2026).",
      intro:
        "Two obligations landlords often miss: declaring foreign tenants’ temporary residence, and reporting rental income for tax.",
      sections: [
        {
          h: "Temporary residence declaration",
          p: [
            "According to the legal sources we reviewed, whoever directly lets a foreigner stay (including a landlord) must declare their temporary residence within 12 hours of arrival, through the Ministry of Public Security’s online system or at the local ward/commune police.",
            "If you rent through an intermediary, agree who files; each side tends to assume the other did. Failing to declare can lead to administrative fines.",
          ],
        },
        {
          h: "Rental income tax",
          p: [
            "Published information says that from 2026 the annual rental revenue threshold rises to 500 million ₫: at or below it no VAT or personal income tax is due, though you still notify the tax office of revenue. Above it you must file and pay (Decree 68/2026/NĐ-CP).",
            "Sources do not fully agree on how tax is calculated above the threshold, so ask your local tax office or an accountant for the exact figure in your case.",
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
        "Từ 2026, doanh thu cho thuê từ 500 triệu đồng/năm trở xuống không phải nộp thuế GTGT và TNCN nhưng vẫn cần thông báo; vượt ngưỡng phải kê khai nộp thuế. Hãy xác nhận với cơ quan thuế vì quy định thay đổi.",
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
        "From 2026, rental revenue up to 500 million ₫/year is not subject to VAT and personal income tax but must still be notified; above that you must file and pay. Confirm with the tax office as rules change.",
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
  if (clean === PATHS[from].prices) return { to, href: PATHS[to].prices };
  if (clean.startsWith(`${PATHS[from].prices}/`)) return { to, href: `${PATHS[to].prices}/${clean.split("/").pop()}` };
  if (clean.startsWith(`${PATHS[from].guides}/`)) {
    const g = findGuide(from, clean.split("/").pop() ?? "");
    if (g) return { to, href: guidePath(g, to) };
  }
  return { to, href: BASE[to] };
}
