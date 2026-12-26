import type { GuideVi } from "../living-guide.vi";

const ELECTRICITY = {
  title: "Giá điện đúng là bao nhiêu",
  text: "Từ ngày 1/11/2026, giá điện sinh hoạt có năm bậc, từ 1.901 ₫/kWh cho 100 kWh đầu tiên đến 3.844 ₫/kWh khi dùng trên 700 kWh, chưa gồm VAT. Người thuê nhà để ở được áp dụng mức giá này. Nếu chủ nhà không kê khai được số người ở, toàn bộ lượng điện tính theo một giá 2.894 ₫/kWh. Từ ngày 25/5/2026, chủ nhà thu tiền điện của người thuê cao hơn quy định có thể bị phạt 20–30 triệu ₫ và phải hoàn lại phần chênh lệch. Nhiều nơi vẫn rao một giá cố định, vì vậy hãy hỏi giá mỗi kWh và xem hóa đơn gần đây trước khi đồng ý. Với căn hộ dịch vụ, hãy hỏi tòa nhà đang trả tiền điện theo biểu giá nào.",
  linkLabel: "Đọc về hóa đơn điện nước",
};
const ELECTRICITY_SOURCES = [
  { label: "Giá điện sinh hoạt từ ngày 1/11/2026 (VietNamNet, tiếng Anh)", note: "Năm bậc giá, chưa gồm VAT" },
  {
    label: "Người thuê trọ trả tiền điện thế nào (Báo Văn Hóa)",
    note: "Thông tư 60/2025/TT-BCT về giá điện cho người thuê và mức phạt theo Nghị định 133/2026/NĐ-CP",
  },
];

export const GUIDE_VI_F: GuideVi = {
  "studio-apartments": {
    title: "Thuê căn hộ studio ở Đà Nẵng ({year}): giá thuê, khu vực và những điều cần kiểm tra",
    hubLabel: "Căn hộ studio",
    summary:
      "Giá studio ở từng khu hôm nay, nên tìm ở đâu nếu muốn gần biển hoặc làm việc từ xa, và cách kiểm tra một căn nhỏ trước khi ký.",
    description:
      "Căn hộ studio cho thuê ở Đà Nẵng: giá cập nhật theo khu vực, An Thượng, Mỹ An và Ngũ Hành Sơn, studio gần biển và lưu ý cho người làm việc từ xa.",
    heroAlt: "Các tòa căn hộ dọc biển Mỹ Khê, Đà Nẵng",
    blocks: [
      {
        text: "Ở Đà Nẵng, “studio” là một phòng dùng để ngủ, sinh hoạt và nấu ăn, có phòng tắm riêng. Từ này bao gồm rất nhiều kiểu: phòng giống khách sạn chỉ có ấm đun nước và tủ lạnh nhỏ, hoặc căn 40 m² có bếp đầy đủ và ban công. Hai studio cùng giá có thể rất khác nhau khi ở, nên hãy so những gì có trong phòng, đừng chỉ nhìn tên gọi.",
      },
      {
        title: "Nên tìm studio ở đâu",
        items: [
          "An Thượng và Mỹ An: quán cà phê, phòng gym, coworking và biển Mỹ Khê đều đi bộ được. Các đường có quán bar ở An Thượng ồn vào buổi tối; các đường dân cư ở Mỹ An yên hơn.",
          "Ngũ Hành Sơn: tên quận cũ, vẫn được dùng trong nhiều tin đăng. Khu này gồm An Thượng và Mỹ An ở phía bắc, Hòa Hải và FPT City ở phía nam. Hãy hỏi rõ là khu nào, vì nếp sống mỗi nơi khác nhau.",
          "Sơn Trà (Phước Mỹ): tiện ra biển buổi sáng, nhiều đường dân cư. Quán cà phê thưa hơn nên đa số đi xe máy hoặc Grab.",
          "Hải Châu: trung tâm bên sông Hàn, gần chợ và quán ăn địa phương. Ra biển mất 10–15 phút đi xe.",
          "Hòa Hải và FPT City: nhà mới hơn, đường yên hơn. Bạn nên có xe máy.",
        ],
      },
      {
        title: "Studio gần biển",
        text: "“Gần biển” trong tin đăng có thể là cách một con đường, cũng có thể là mười phút đi xe. Hãy xin vị trí tòa nhà trên bản đồ và tự đi bộ thử. Phía sau dãy nhà cao tầng đầu tiên, bạn không có view biển nhưng thường ít gió, ít hơi muối và ít tiếng xe hơn. Nếu ở sát biển, hãy xem máy lạnh và lan can có gỉ không, quanh cửa sổ có ẩm không.",
        linkLabel: "Xem studio ghi gần biển",
      },
      {
        title: "Nếu bạn làm việc tại nhà",
        items: [
          "Bàn và ghế: xin ảnh có đặt thước dây bên cạnh. Ghế ăn dùng cuối tuần thì được, ngồi ba tháng sẽ đau lưng.",
          "Internet: đo tốc độ và gọi video thử ngay tại chỗ bạn sẽ ngồi. Hỏi đường truyền là của riêng bạn hay dùng chung cả tòa nhà.",
          "Tiếng ồn: ghé một lần vào sáng ngày thường, khi công trình bắt đầu làm, và một lần sau 21 giờ.",
          "Ánh sáng và nhiệt: cửa sổ hướng tây làm phòng nhỏ nóng vào buổi chiều. Kiểm tra máy lạnh có mát tới bàn làm việc không.",
          "Dự phòng: một SIM data giúp bạn khi internet của tòa nhà bị ngắt.",
        ],
      },
      {
        title: "Mười phút kiểm tra khi xem nhà",
        items: [
          "Bếp: có bếp nấu, bồn rửa và máy hút mùi, hay chỉ có ấm đun và tủ lạnh? Ở chung một phòng, mùi nấu ăn sẽ bay tới giường.",
          "Cửa sổ: mở ra ngoài trời, hay ra hành lang hoặc giếng trời?",
          "Phòng tắm: mở vòi sen và nước nóng, xem sàn có thoát nước không.",
          "Giặt giũ: máy giặt ở trong phòng, dùng chung hay trả tiền theo lần? Trời mưa thì phơi đồ ở đâu?",
          "Chỗ để đồ: có chỗ cho va li và treo quần áo không?",
          "Công tơ: có công tơ điện riêng cho căn này không? Chụp lại chỉ số vào ngày dọn vào.",
          "Cửa ra vào: có khóa được từ bên trong không, và ai còn giữ chìa khóa?",
        ],
      },
      {
        title: "Studio hay căn một phòng ngủ?",
        text: "Studio có tiền thuê và tiền máy lạnh thấp hơn, hợp với một người ở ngoài gần cả ngày. Hãy nghĩ tới căn một phòng ngủ nếu bạn gọi điện khi có người khác ở nhà, làm việc khuya, hoặc hai người ở hơn một hai tháng: khoản chênh lệch chính là để có cánh cửa giữa giường và bàn làm việc. Hãy so giá hôm nay của cả hai loại ở khu bạn muốn trước khi quyết định.",
        linkLabel: "Xem căn hộ một phòng ngủ",
      },
      ELECTRICITY,
      {
        title: "Tìm studio nhanh",
        items: [
          { label: "Studio ở An Thượng và Mỹ An" },
          { label: "Studio ở Sơn Trà" },
          { label: "Studio ở Hải Châu" },
          { label: "Studio dưới $300 mỗi tháng" },
          { label: "Studio có nội thất" },
        ],
      },
      { title: "Nguồn", items: ELECTRICITY_SOURCES },
      {
        title: "Câu hỏi thường gặp",
        items: [
          {
            question: "Nên tìm studio gần biển Đà Nẵng ở đâu?",
            answer:
              "Hãy bắt đầu với An Thượng và Mỹ An nếu muốn đi bộ tới quán cà phê và coworking, hoặc Sơn Trà (Phước Mỹ) nếu muốn đường yên hơn. Cả hai đều cạnh biển Mỹ Khê. Hãy xin vị trí trên bản đồ, vì “gần biển” có thể là những khoảng cách rất khác nhau.",
          },
          {
            question: "Ngũ Hành Sơn có hợp với người làm việc từ xa không?",
            answer:
              "Phía bắc Ngũ Hành Sơn, quanh An Thượng và Mỹ An, có quán cà phê và coworking đi bộ được. Phía nam, quanh Hòa Hải và FPT City, yên và thưa hơn nên bạn cần xe máy. Hãy đo internet ngay trong căn: chất lượng phụ thuộc vào tòa nhà nhiều hơn vào khu vực.",
          },
          {
            question: "Studio ở Đà Nẵng có sẵn nội thất không?",
            answer:
              "Đa số studio trên trang của chúng tôi ghi có nội thất. Thường là giường, tủ quần áo, máy lạnh và tủ lạnh. Hãy xin danh sách bằng văn bản những đồ để lại, gồm cả bàn làm việc, máy giặt và đồ bếp.",
          },
          {
            question: "Có thể thuê studio chỉ vài tháng không?",
            answer:
              "Một số chủ nhà nhận thuê ba tháng, một ít nhận một tháng. Nhiều tin không ghi thời hạn tối thiểu, nên bạn hãy hỏi. Ghi rõ thời hạn, giá thuê và thời gian báo trước bằng văn bản.",
          },
        ],
      },
      {
        title: "Bước tiếp theo",
        text: "Cho chúng tôi biết ngân sách, ngày dọn vào và khu vực, chúng tôi gửi danh sách phù hợp trong 24 giờ, miễn phí cho người thuê. Chúng tôi hỏi lại môi giới xem từng căn còn trống không trước khi bạn hẹn xem. Bạn ký với chủ nhà hoặc môi giới của họ, và phần việc của chúng tôi kết thúc khi bạn ký.",
        linkLabel: "Cho chúng tôi biết nhu cầu của bạn",
      },
    ],
  },

  "one-to-three-month-rentals": {
    title: "Thuê căn hộ có nội thất ở Đà Nẵng từ một đến ba tháng ({year})",
    hubLabel: "Thuê một đến ba tháng",
    summary:
      "Cách tìm nhà có nội thất cho một, hai hoặc ba tháng: căn nào nhận, giá bao nhiêu và cần thống nhất gì bằng văn bản.",
    description:
      "Căn hộ có nội thất ở Đà Nẵng cho thời gian ở một đến ba tháng: giá cập nhật, chủ nhà nào nhận thuê ngắn, Airbnb hay thuê trực tiếp, số ngày visa và tiền cọc.",
    heroAlt: "Biển Mỹ Khê và bờ biển Đà Nẵng nhìn từ trên cao",
    blocks: [
      {
        text: "Ở từ một đến ba tháng là nằm giữa hai thị trường. Trang đặt phòng du lịch dễ đặt nhưng tính giá cho khách du lịch. Hợp đồng thông thường rẻ hơn, nhưng nhiều chủ nhà thích sáu hoặc mười hai tháng. Bạn cần tìm những căn ở giữa: có nội thất, dọn vào ở ngay và chủ nhà đồng ý cho thuê ngắn.",
      },
      {
        title: "Cách nào hợp với thời gian ở của bạn",
        columns: ["Cách thường phù hợp", "Điều cần lưu ý"],
        rows: [
          { label: "Tối đa một tháng", cells: ["Giá theo tháng trên trang đặt phòng, hoặc căn hộ dịch vụ", "So tổng tiền gồm cả phí và tiền điện"] },
          { label: "Một đến hai tháng", cells: ["Căn hộ dịch vụ, hoặc chủ nhà cho thuê theo tháng", "Ít chủ nhà ghi nhận một tháng, nên hãy hỏi"] },
          { label: "Ba tháng", cells: ["Căn có nội thất, hợp đồng ba tháng", "Đếm số ngày visa trước khi chốt ngày kết thúc"] },
          { label: "Chưa chắc", cells: ["Ở một tháng trước, rồi ký dài hơn ở khu bạn thích", "Hỏi luôn giá thuê ba tháng ngay từ đầu"] },
        ],
      },
      {
        title: "Các bước thuê nhà ba tháng",
        items: [
          "Chốt ngày và đếm số ngày. Ba tháng theo lịch có thể là 92 ngày, còn e-visa cho phép ở tối đa 90 ngày.",
          "Nếu chưa ở Đà Nẵng, hãy đặt một tuần ở chỗ đơn giản để đi xem nhà trực tiếp.",
          "Chọn trước các căn có nội thất nhận thuê ba tháng, rồi hỏi thêm các căn không ghi thời hạn tối thiểu.",
          "Gửi cùng một tin nhắn cho mọi môi giới (có mẫu bên dưới) để dễ so câu trả lời.",
          "Xem trực tiếp, hoặc gọi video trực tiếp quay cả con đường, cửa ra vào và bàn làm việc.",
          "Có hợp đồng ngắn bằng văn bản: tên, địa chỉ, ngày, giá thuê, tiền cọc, giá điện và cách xử lý nếu bạn rời đi sớm.",
          "Chỉ trả tiền cho người có tên trong hợp đồng, sau khi đã xem nhà và kiểm tra giấy tờ của chủ nhà.",
          "Hỏi ai khai báo tạm trú cho bạn và giữ một bản xác nhận.",
        ],
      },
      {
        title: "Mẫu tin nhắn để bạn sao chép",
        text: "“Chào anh/chị, tôi cần thuê studio hoặc căn một phòng ngủ có nội thất ở Đà Nẵng từ ngày [..] đến ngày [..]. Căn này còn trống trong thời gian đó không, và anh/chị có nhận hợp đồng với thời hạn này không? Giá thuê mỗi tháng cho thời gian đó, tiền cọc và giá điện mỗi kWh là bao nhiêu? Đã gồm Wi-Fi, nước và dọn phòng chưa? Anh/chị gửi giúp tôi video căn hộ và vị trí trên bản đồ. Cảm ơn anh/chị.”",
      },
      {
        title: "Vì sao thuê ngắn có thể đắt hơn",
        items: [
          "Thời hạn: chủ nhà phải tìm người thuê mới sớm hơn, nên hãy hỏi cùng lúc giá cho một, ba và sáu tháng.",
          "Những gì đã gồm: nếu giá đã có Wi-Fi, dọn phòng và nước thì mức giá cao hơn có thể lại lợi hơn.",
          "Mùa: khu gần biển đông nhất vào mùa khô, khoảng tháng 2 đến tháng 8. Nếu ở thời gian này, hãy hỏi sớm hơn.",
          "Chi phí ban đầu: ghế, nồi hay chăn ga phải mua sẽ chia cho ba tháng thay vì mười hai tháng.",
          "Phí môi giới: nếu có, hãy hỏi cách tính cho hợp đồng ngắn.",
        ],
      },
      {
        title: "Airbnb hay thuê trực tiếp cho một tháng?",
        text: "Hãy so tổng tiền cho cùng ngày ở. Với trang đặt phòng, lấy giá cuối cùng ở bước thanh toán, đã gồm phí. Với nhà thuê trực tiếp, cộng tiền thuê, điện, nước, Wi-Fi, dọn phòng và phí môi giới nếu có. Trang đặt phòng có nơi để khiếu nại và chính sách hủy rõ ràng. Thuê trực tiếp thường cần tiền cọc, và ở càng lâu bạn càng có nhiều căn để chọn. Ở vài tuần, sự tiện lợi có thể đáng tiền; ở ba tháng, hãy lấy giá của cả hai cách.",
      },
      {
        title: "Cho hợp đồng khớp với visa",
        text: "E-visa Việt Nam dành cho mọi quốc tịch và cho phép ở tối đa 90 ngày, nhập cảnh một hoặc nhiều lần. Hợp đồng thuê và thời gian được phép ở là hai việc riêng, nên hợp đồng dài hơn visa không giúp gia hạn visa. Hãy để hợp đồng kết thúc trước hoặc đúng ngày cuối bạn được phép ở, hoặc ghi rõ bằng văn bản rằng bạn có thể rời đi khi báo trước một tháng.",
        linkLabel: "Đọc hướng dẫn về visa",
      },
      {
        title: "Nên ghi gì trong hợp đồng ngắn",
        items: [
          "Ngày dọn vào và ngày trả nhà chính xác, không ghi chung chung “ba tháng”.",
          "Bạn có được gia hạn không, phải báo trước khi nào và giá thuê khi đó.",
          "Tiền cọc, các lý do được trừ tiền và ngày hoàn cọc. Khi ở ngắn, hãy đề nghị kiểm tra nhà và hoàn cọc trước chuyến bay.",
          "Bạn phải trả gì nếu rời đi sớm.",
          "Danh sách nội thất và thiết bị, kèm ảnh.",
        ],
      },
      ELECTRICITY,
      {
        title: "Tìm nhà thuê ngắn",
        items: [
          { label: "Nhà nhận thuê từ ba tháng trở xuống" },
          { label: "Căn một phòng ngủ có nội thất, nhận thuê ba tháng" },
          { label: "Nhà nhận thuê một tháng" },
          { label: "Studio có nội thất, mọi thời hạn" },
          { label: "Bạn ở sáu tháng?" },
        ],
      },
      {
        title: "Nguồn",
        items: [
          { label: "Cổng e-visa Việt Nam", note: "Nơi nộp đơn chính thức" },
          { label: "Quy định về visa (trang du lịch quốc gia Việt Nam)", note: "E-visa cho mọi quốc tịch, tối đa 90 ngày" },
          ...ELECTRICITY_SOURCES,
        ],
      },
      {
        title: "Câu hỏi thường gặp",
        items: [
          {
            question: "Có thể ký hợp đồng thuê ba tháng ở Đà Nẵng không?",
            answer:
              "Có. Một số chủ nhà ghi thời hạn tối thiểu ba tháng, và một số khác đồng ý khi bạn hỏi. Hãy kiểm tra căn đó có nội thất không, vì không phải căn cho thuê ngắn nào cũng có. Số căn trên trang này nhận thuê ba tháng hôm nay có ở đầu bài.",
          },
          {
            question: "Có thể tìm sẵn căn hộ trước khi đến không?",
            answer:
              "Bạn có thể chọn trước, đặt câu hỏi và xem nhà qua video trực tiếp trước khi đi. Hãy chờ đến khi đã xem nhà, trực tiếp hoặc qua video trực tiếp, và kiểm tra người nhận tiền có quyền cho thuê rồi mới đặt cọc.",
          },
          {
            question: "Tôi có $600 mỗi tháng và ở ba tháng. Tôi thuê được gì?",
            answer:
              "Hãy so $600 với các mức giá phổ biến trong bảng ở trên, rồi chừa lại một phần cho tiền điện và các khoản chưa gồm trong tiền thuê. Nếu căn một phòng ngủ không còn dư, hãy xem studio hoặc một con đường xa biển hơn.",
          },
          {
            question: "Ở ngắn có cần khai báo tạm trú không?",
            answer:
              "Có. Người nước ngoài phải được khai báo tạm trú ở mỗi địa chỉ, dù ở bao lâu. Chủ nhà hoặc người được ủy quyền làm việc này, thường trong vòng 12 giờ từ khi bạn đến.",
          },
        ],
      },
      {
        title: "Bước tiếp theo",
        text: "Gửi cho chúng tôi ngày ở, ngân sách và khu vực. Chúng tôi hỏi môi giới xem căn nào còn trống và nhận thời hạn của bạn, rồi gửi danh sách trong 24 giờ, miễn phí cho người thuê. Bạn ký với chủ nhà hoặc môi giới của họ, và phần việc của chúng tôi kết thúc khi bạn ký.",
        linkLabel: "Cho chúng tôi biết ngày ở",
      },
    ],
  },

  "serviced-apartment-or-standard-rental": {
    title: "Căn hộ dịch vụ hay nhà thuê thông thường ở Đà Nẵng: gồm những gì và nên chọn loại nào",
    hubLabel: "Căn hộ dịch vụ hay thông thường",
    summary:
      "Hai loại khác nhau thế nào về hóa đơn, dọn phòng, thời hạn thuê và sự riêng tư, và cách so chi phí thật mỗi tháng.",
    description:
      "So sánh căn hộ dịch vụ và nhà thuê thông thường ở Đà Nẵng: những gì đã gồm, thời hạn thuê, tiền điện, dọn phòng, internet để làm việc từ xa và tổng chi phí.",
    heroAlt: "Cầu Rồng bắc qua sông Hàn ở Đà Nẵng",
    blocks: [
      {
        text: "Tin đăng ở Đà Nẵng không có định nghĩa chung cho “căn hộ dịch vụ”. Có tòa nhà dọn phòng hai lần mỗi tuần và thay ga giường; có nơi gọi như vậy chỉ vì đã gồm Wi-Fi. Hãy xác định dịch vụ nào bạn thật sự muốn trả tiền, rồi hỏi rõ từng dịch vụ.",
      },
      {
        title: "Đặt cạnh nhau",
        columns: ["Căn hộ dịch vụ", "Nhà thuê thông thường"],
        rows: [
          { label: "Bạn làm việc với ai", cells: ["Quản lý tòa nhà hoặc lễ tân", "Chủ nhà hoặc môi giới của họ"] },
          { label: "Thời gian ở thường gặp", cells: ["Từ một tháng, đôi khi ngắn hơn", "Thường sáu hoặc mười hai tháng; một số nhận ba tháng"] },
          { label: "Dọn phòng", cells: ["Thường đã gồm; hỏi mấy lần một tuần", "Bạn tự thuê và trả tiền"] },
          { label: "Wi-Fi", cells: ["Thường đã gồm, hay dùng chung", "Đường riêng của bạn hoặc của chủ nhà"] },
          { label: "Tiền điện", cells: ["Thường tính thêm theo công tơ", "Theo công tơ, ngoài tiền thuê"] },
          { label: "Sửa chữa", cells: ["Nhân viên tòa nhà", "Chủ nhà; ghi thời gian xử lý trong hợp đồng"] },
          { label: "Không gian", cells: ["Chủ yếu studio và một phòng ngủ", "Từ studio đến nhà nguyên căn"] },
          { label: "Riêng tư", cells: ["Nhân viên có thể vào dọn phòng", "Bạn thống nhất khi nào chủ nhà được đến"] },
        ],
      },
      {
        title: "Chọn căn hộ dịch vụ nếu",
        items: [
          "Bạn ở một đến ba tháng, hoặc mới đến và muốn tìm hiểu các khu trước.",
          "Bạn không muốn tự lắp internet, mua đồ bếp hay tìm người dọn nhà.",
          "Bạn ở một mình hoặc hai người, và một phòng hoặc một phòng ngủ là đủ.",
          "Bạn muốn có người trong tòa nhà khi có thứ bị hỏng.",
        ],
      },
      {
        title: "Chọn nhà thuê thông thường nếu",
        items: [
          "Bạn ở từ sáu tháng và muốn chia chi phí ban đầu cho thời gian dài hơn.",
          "Bạn cần thêm phòng ngủ, chỗ làm việc riêng hoặc một căn nhà.",
          "Bạn muốn đường internet riêng và chủ động hơn với không gian của mình.",
          "Bạn thoải mái tự thống nhất hóa đơn và sửa chữa với chủ nhà.",
        ],
      },
      {
        title: "Cách so chi phí thật mỗi tháng",
        items: [
          "Ghi giá thuê cho đúng số tháng bạn sẽ ở.",
          "Cộng tiền điện: giá mỗi kWh nhân với lượng điện trên hóa đơn gần đây của chính căn đó.",
          "Cộng nước, Wi-Fi, gửi xe và phí tòa nhà nếu chưa gồm.",
          "Cộng tiền dọn nhà và giặt ủi, nếu ở nhà thuê thông thường bạn cũng sẽ trả.",
          "Cộng những thứ phải mua, chia cho số tháng bạn ở.",
          "So hai tổng. Nếu gần bằng nhau, hãy chọn theo vị trí, tiếng ồn và ánh sáng.",
        ],
      },
      {
        title: "Làm việc từ xa: khác nhau ở đâu",
        items: [
          "Wi-Fi dùng chung có thể chậm vào buổi tối. Ở tòa nhà dịch vụ, hãy thử cả sau 20 giờ lẫn ban ngày.",
          "Hỏi xem bạn có được lắp đường internet riêng không, và ai trả nếu bạn rời đi sớm.",
          "Hỏi giờ dọn phòng để không trùng với cuộc gọi của bạn.",
          "Đề nghị có bàn và ghế làm việc tử tế. Cả hai loại chủ nhà đều có thể thêm nếu bạn hỏi trước khi ký.",
        ],
      },
      {
        title: "Câu hỏi dành cho tòa nhà dịch vụ",
        items: [
          "Giá thuê gồm những dịch vụ nào, bao lâu một lần? Hãy xin danh sách bằng văn bản.",
          "Giá điện mỗi kWh là bao nhiêu, và tôi xem hóa đơn tháng trước của căn này được không?",
          "Nếu ở ba tháng thay vì một tháng thì giá là bao nhiêu?",
          "Tôi xem đúng căn sẽ ở được không, thay vì một căn tương tự?",
          "Ai khai báo tạm trú cho tôi, và tôi có nhận được bản xác nhận không?",
          "Sau khi tôi trả phòng, khi nào hoàn cọc?",
        ],
      },
      ELECTRICITY,
      { title: "Nguồn", items: ELECTRICITY_SOURCES },
      {
        title: "Câu hỏi thường gặp",
        items: [
          {
            question: "Căn hộ dịch vụ ở Đà Nẵng có đắt hơn nhà thuê thông thường không?",
            answer:
              "Với cùng cỡ căn, tiền thuê thường cao hơn vì đã tính dọn phòng, Wi-Fi và nhân viên. Khi ở ngắn, khoảng cách có thể thu hẹp, vì ở nhà thuê thông thường bạn phải tự trả chi phí ban đầu. Hãy so tổng tiền mỗi tháng cho đúng thời gian bạn ở.",
          },
          {
            question: "Căn hộ dịch vụ ở Đà Nẵng gồm những gì?",
            answer:
              "Thường có nội thất, Wi-Fi và dọn phòng ở mức nào đó. Tiền điện hay tính riêng. Mỗi tòa nhà tự quyết định, nên hãy xin danh sách bằng văn bản, ghi rõ số lần dọn phòng và giá điện.",
          },
          {
            question: "Loại nào hợp với người làm việc từ xa hơn?",
            answer:
              "Ở một đến ba tháng, căn hộ dịch vụ giúp bạn khỏi lắp internet và mua nội thất. Ở lâu hơn, nhà thuê thông thường cho bạn đường internet riêng và chỗ làm việc tách biệt. Với cả hai, hãy gọi video thử ngay tại bàn trước khi đồng ý.",
          },
          {
            question: "Ở nhà thuê thông thường có thể thuê người dọn nhà không?",
            answer:
              "Có. Bạn có thể tự tìm người dọn, hoặc hỏi chủ nhà hay môi giới xem tòa nhà có sẵn người không. Hãy thống nhất giá mỗi lần và ai giữ chìa khóa.",
          },
        ],
      },
      {
        title: "Bước tiếp theo",
        text: "Ít tin trên trang của chúng tôi dùng từ “căn hộ dịch vụ”, nên hãy cho biết dịch vụ nào quan trọng với bạn: dọn phòng, Wi-Fi, thang máy hay bàn làm việc. Chúng tôi hỏi môi giới và gửi danh sách trong 24 giờ, miễn phí cho người thuê. Bạn ký với chủ nhà hoặc môi giới của họ, và phần việc của chúng tôi kết thúc khi bạn ký.",
        linkLabel: "Cho chúng tôi biết nhu cầu của bạn",
      },
    ],
  },
};
