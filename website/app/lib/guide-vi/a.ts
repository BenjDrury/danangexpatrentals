import type { GuideVi } from "../living-guide.vi";

export const GUIDE_VI_A: GuideVi = {
  "cost-of-living": {
    title: "Chi phí sinh hoạt ở Đà Nẵng năm {year}",
    hubLabel: "Chi phí sinh hoạt",
    summary:
      "Giá tham khảo thực tế cho ăn uống, đi lại, hoạt động và ngân sách hằng tháng — để bạn hình dung cuộc sống thường ngày.",
    description:
      "Cẩm nang chi phí sinh hoạt ở Đà Nẵng cho người nước ngoài: giá nhà hàng, cà phê, Grab, học lướt sóng, phòng gym, điện nước và ví dụ ngân sách hằng tháng.",
    heroAlt: "Quầy rau xanh tươi ở chợ buổi sáng tại Đà Nẵng",
    blocks: [
      {
        text: "Đà Nẵng vẫn là một trong những thành phố ven biển có chi phí dễ chịu nhất Việt Nam với cư dân quốc tế — nhưng “rẻ” còn tùy bạn ăn uống, đi lại thế nào và sống ở khu nào. Dưới đây là mức giá tham khảo tính theo USD. Hãy xem đây là con số ước chừng; lạm phát và khu vực đều ảnh hưởng.",
      },
      {
        title: "Lên kế hoạch cho tháng đầu tiên",
        text: "Đây là giá sinh hoạt hằng ngày. Còn khoản tiền mặt cần có ngay từ đầu — tiền cọc, tiền thuê tháng đầu, chi phí lắp đặt — hãy xem ngân sách tháng đầu tiên.",
        linkLabel: "Xem ngân sách tháng đầu tiên",
      },
      {
        title: "Ăn ngoài — quán địa phương, bình dân",
        rows: [
          { item: "Cơm / bún / phở ở quán địa phương", note: "Bữa trưa hoặc tối no bụng" },
          { item: "Bánh mì" },
          { item: "Nước ép / sinh tố" },
          { item: "Cà phê sữa đá", note: "Quán vỉa hè hoặc quán nhỏ" },
          { item: "Bia ở quán địa phương" },
        ],
        footnote: "Đồ ăn địa phương chính là thứ giữ cho Đà Nẵng thực sự rẻ.",
      },
      {
        title: "Quán cà phê & ăn uống kiểu Tây",
        rows: [
          { item: "Cà phê specialty / flat white", note: "Các dãy quán cà phê của người nước ngoài" },
          { item: "Đĩa brunch / set bánh mì bơ" },
          { item: "Burger + khoai tây chiên ở quán bình dân" },
          { item: "Pizza (cỡ cá nhân / chia sẻ)" },
          { item: "Bữa tối tầm trung cho hai người", note: "Ngon, đàng hoàng nhưng không sang chảnh" },
          { item: "Hải sản / bữa tối hẹn hò cho hai người" },
          { item: "Cocktail ở quán bar bên biển" },
        ],
      },
      {
        title: "Đi chợ & nấu ăn ở nhà",
        rows: [
          { item: "Đi chợ hằng tuần (1 người, đồ địa phương)" },
          { item: "Đi siêu thị hằng tuần (kèm một ít đồ nhập)" },
          { item: "Phô mai nhập khẩu / đặc sản", price: "Giá cao", note: "Thường đắt gấp 2–4 lần ở nước bạn" },
          { item: "Bình nước lớn giao tận nơi" },
        ],
        footnote: "Nấu bằng nguyên liệu địa phương giúp chi phí thấp; đồ khô kiểu Tây thì cộng dồn rất nhanh.",
      },
      {
        title: "Đi lại",
        rows: [
          { item: "GrabBike đi trong thành phố" },
          { item: "GrabCar quãng ngắn" },
          { item: "Thuê xe máy (theo tháng)", note: "Tùy xe và mùa" },
          { item: "Tiền xăng nếu dùng nhẹ mỗi tuần", price: "$5–15 / tháng", note: "Khoảng $0,70 một lít vào tháng 12/2026" },
          { item: "Xe ôm quãng ngắn" },
        ],
      },
      {
        title: "Biển, thể thao & giải trí",
        rows: [
          { item: "Học lướt sóng (nhóm / buổi làm quen)", note: "Khu Mỹ Khê / Sơn Trà" },
          { item: "Thuê ván lướt sóng (nửa ngày)" },
          { item: "Một buổi yoga lẻ" },
          { item: "Thẻ phòng gym", price: "$10–60 / tháng", note: "Phòng gym bình dân → câu lạc bộ có hồ bơi" },
          { item: "Massage (60–90 phút)", note: "Từ tiệm địa phương đến spa" },
          { item: "Vé xem phim" },
          { item: "Đi Hội An trong ngày (Grab / xe buýt)", note: "Tùy phương tiện" },
        ],
      },
      {
        title: "Nhà ở & làm việc (ngoài tiền thuê)",
        rows: [
          { item: "Điện + nước (dùng điều hòa vừa phải)", price: "$25–60 / tháng" },
          { item: "Điện (dùng điều hòa nhiều / tháng nóng)", price: "$60–120+ / tháng" },
          { item: "Internet cáp quang tại nhà", price: "$10–20 / tháng" },
          { item: "Vé coworking theo ngày" },
          { item: "Bàn coworking theo tháng" },
          { item: "Giặt ủi (giặt & gấp)", price: "$1–2 / kg" },
          { item: "Người dọn nhà (nửa ngày)" },
        ],
      },
      {
        title: "Ngân sách sinh hoạt hằng tháng ước tính (chưa gồm tiền thuê nhà)",
        rows: [
          { item: "Lối sống tiết kiệm kiểu địa phương", note: "Chủ yếu ăn món Việt, đi xe máy, ít chi thêm" },
          { item: "Kiểu expat thoải mái", note: "Cà phê, thỉnh thoảng ăn đồ Tây, có hoạt động" },
          { item: "Thoải mái + giao lưu nhiều", note: "Thường xuyên ăn ngoài, chơi thể thao, dùng coworking" },
        ],
        footnote:
          "Cộng thêm tiền thuê nhà — thường khoảng $300–700 cho một căn studio/1 phòng ngủ thoải mái ở các khu phổ biến. Tiền cọc khi bắt đầu hợp đồng thường là 1–2 tháng.",
      },
      {
        title: "Mẹo nhanh",
        items: [
          "Nhà ở thường là khoản chi lớn nhất — khu vực và chất lượng hoàn thiện quan trọng hơn mức trung bình của cả thành phố.",
          "Nếu hầu hết ngày bạn ăn đồ địa phương và vài lần mỗi tuần ăn đồ Tây, chi phí vẫn rất dễ kiểm soát.",
          "Dùng điều hòa vào mùa hè có thể khiến hóa đơn điện cao hơn bạn nghĩ — hãy hỏi hóa đơn trung bình trước khi ký.",
          "Các mức giá trên chỉ là ví dụ USD gần đúng để định hướng, không phải báo giá.",
        ],
      },
    ],
  },

  neighbourhoods: {
    title: "Nên ở khu nào tại Đà Nẵng năm {year}: so sánh giá thuê, biển và tiếng ồn",
    hubLabel: "Khu vực nên ở",
    summary:
      "So sánh An Thượng, Sơn Trà, Hải Châu và khu phía nam yên tĩnh: giá thuê hôm nay, quãng đi bộ ra biển, tiếng ồn, ngập nước và khu nào hợp với ai.",
    description:
      "Nên thuê nhà ở khu nào tại Đà Nẵng: An Thượng hay Sơn Trà, Hải Châu, Hòa Hải và FPT City, so sánh theo giá thuê hôm nay, đường ra biển, tiếng ồn, ngập nước và tên phường mới.",
    heroAlt: "Toàn cảnh biển Mỹ Khê và đường bờ biển Đà Nẵng nhìn từ trên cao",
    blocks: [
      {
        text: "Sông Hàn chia Đà Nẵng thành hai bên. Bờ đông là phía biển: Sơn Trà ở phía bắc, tiếp đến là Mỹ An và An Thượng, rồi Hòa Hải và FPT City ở phía nam. Bờ tây là phía thành phố: Hải Châu ở trung tâm, xa hơn là Thanh Khê và Liên Chiểu. Hãy chọn bên sông trước, rồi đến khu, sau đó mới đến con đường.",
      },
      {
        title: "So sánh các khu ở Đà Nẵng",
        columns: ["Hợp với", "Đi lại", "Điểm cần cân nhắc"],
        rows: [
          {
            label: "An Thượng & Mỹ An",
            cells: ["Người mới đến, làm việc từ xa, muốn làm quen bạn mới", "Đi bộ được gần như mọi nơi", "Quán bar, công trình và khách du lịch; các đường dân cư ở Mỹ An yên hơn"],
          },
          {
            label: "Sơn Trà (Phước Mỹ)",
            cells: ["Ở lâu gần biển, gia đình", "Xe máy hoặc Grab khi đi cà phê, mua sắm", "Ít quán cà phê gần nhà; đường lớn ven biển đông xe"],
          },
          {
            label: "Hải Châu",
            cells: ["Thích phố xá, đi làm văn phòng, món ăn địa phương", "Cửa hàng và dịch vụ ở gần; ra biển mất 10–15 phút đi xe", "Ồn tiếng xe, một số đường trung tâm bị ngập"],
          },
          {
            label: "Hòa Hải & FPT City",
            cells: ["Gia đình, cần rộng rãi, buổi tối yên tĩnh", "Hầu như đi đâu cũng cần xe máy hoặc ô tô", "Xa trung tâm, buổi tối ít hàng quán"],
          },
          {
            label: "Hòa Xuân & Cẩm Lệ",
            cells: ["Gia đình muốn nhà mới gần sông", "Xe máy hoặc ô tô", "Không đi bộ ra biển được; một số đường thấp bị ngập"],
          },
          {
            label: "Thanh Khê",
            cells: ["Ngân sách thấp, làm việc trong thành phố", "Xe máy", "Đông đúc, gần sân bay"],
          },
        ],
      },
      {
        title: "An Thượng hay Sơn Trà?",
        columns: ["An Thượng & Mỹ An", "Sơn Trà (Phước Mỹ)"],
        rows: [
          { label: "Không khí", cells: ["Khu phố nhỏ dày quán cà phê, nhà hàng, phòng gym và quán bar", "Khu dân cư gần biển, nhiều hàng xóm người Việt"] },
          { label: "Không có xe máy", cells: ["Vẫn tiện", "Được nếu ở sát biển; đa số đi xe máy hoặc Grab"] },
          { label: "Buổi tối", cells: ["Nhộn nhịp, ồn ở các đường có quán bar", "Đường nhánh yên hơn, đường ven biển đông xe"] },
          { label: "Làm việc tại nhà", cells: ["Đi bộ được tới coworking và quán cà phê; nhớ kiểm tra tiếng ồn và công trình", "Yên hơn khi gọi video; tới coworking phải đi xe"] },
          { label: "Làm quen bạn mới", cells: ["Dễ, có nhiều người mới đến", "Chậm hơn, gần với đời sống địa phương"] },
          { label: "Thường hợp hơn khi", cells: ["Ở một, hai tháng đầu, hoặc muốn đi bộ là chính", "Ở từ sáu tháng trên con đường yên hơn"] },
        ],
      },
      {
        title: "Nên chọn khu nào trong hai khu này?",
        text: "Giá thuê và quãng đường ra biển có thể không phải yếu tố quyết định: khi chúng tôi so các tin đăng ngày 26/12/2026, hai khu khá sát nhau ở cả hai điểm, và bảng ở trên là số liệu hôm nay. Khác biệt nằm ở buổi tối và cách đi lại. Chọn An Thượng nếu bạn đến một mình, không đi xe máy hoặc muốn làm quen bạn mới trong những tuần đầu. Chọn Sơn Trà nếu bạn khó ngủ khi ồn, hay gọi điện ở nhà hoặc định ở lâu. Nếu còn phân vân, hãy xem các đường dân cư ở Mỹ An: bạn vẫn đi bộ được tới An Thượng mà ngủ xa các quán bar.",
        linkLabel: "Đọc cẩm nang khu Sơn Trà",
      },
      {
        title: "Mỹ An và An Thượng",
        text: "Mỹ An là tên phường cũ mà mọi người vẫn dùng; An Thượng là khu phố có các đường đánh số nằm trong đó, gần biển Mỹ Khê. Quán cà phê, đồ ăn kiểu Âu, phòng gym và coworking đều đi bộ được, nên đây là nơi dễ bắt đầu nhất. Mức độ ồn thay đổi theo từng con đường. Hãy hỏi trong vòng 100 mét có quán bar nào không, và ghé lại sau 9 giờ tối trước khi ký hợp đồng.",
        linkLabel: "Đọc cẩm nang khu An Thượng và Mỹ An",
      },
      {
        title: "Sơn Trà và Phước Mỹ",
        text: "Trong tin đăng, “Sơn Trà” thường chỉ các đường ở phía bắc An Thượng, từ Phước Mỹ lên phía bán đảo. Khu này nhiều nhà dân hơn, tiện ra biển buổi sáng và ít nơi dành riêng cho người nước ngoài. Nhà lùi vào một, hai con đường thì yên hơn nhà ngay trên đường lớn ven biển. Trên giấy tờ, Phước Mỹ nay thuộc phường An Hải, không phải phường Sơn Trà, nên hãy kiểm tra địa chỉ ghi trong hợp đồng.",
        linkLabel: "Xem nhà ở Sơn Trà",
      },
      {
        title: "Hải Châu, trung tâm thành phố",
        text: "Hải Châu là khu làm việc của thành phố ở bờ tây: chợ, ngân hàng, bệnh viện, cơ quan nhà nước và quán ăn địa phương đều gần, bờ sông hợp để đi dạo buổi tối. Khu này hợp với bạn nếu bạn làm việc trong thành phố hoặc muốn sống giữa hàng xóm người Việt. Tòa nhà cao tầng ven sông và căn hộ nhỏ phía trong cùng mang một tên khu, nên giá thuê chênh nhau nhiều. Hãy so từng tòa nhà, đừng chỉ nhìn giá chung của khu.",
        linkLabel: "Đọc cẩm nang khu Hải Châu",
      },
      {
        title: "Hòa Hải và FPT City, khu phía nam yên tĩnh",
        text: "Từ Mỹ An đi về phía nam, đường rộng hơn và nhà mới hơn. Gia đình và người thuê dài hạn chọn khu này vì rộng rãi và yên tĩnh. Bạn nên có xe máy hoặc ô tô, vì quán cà phê, trung tâm và phần lớn chỗ chơi buổi tối đều phải đi xe. Nếu bạn thích phía nam vì gần Hội An, hãy cân nhắc cả việc ở ngay Hội An.",
        linkLabel: "Đọc cẩm nang khu Hòa Hải và FPT City",
      },
      {
        title: "Bên sông hay bên biển?",
        text: "Ở Hải Châu, bạn gần sông, dịch vụ và món ăn địa phương, còn ra biển mất 10–15 phút đi xe. Phía biển (Sơn Trà, Mỹ An, Hòa Hải) cho bạn buổi sáng bên bờ nước và không khí biển. Đổi lại, hơi muối làm đồ điện tử, xe máy và đồ kim loại nhanh hỏng, và các tòa nhà sát biển hứng nhiều gió hơn vào mùa bão. Khi xem nhà, hãy để ý gỉ sét và ẩm mốc.",
      },
      {
        title: "Khu nào hay ngập vào mùa mưa?",
        text: "Ngập hay không tùy con đường nhiều hơn tùy khu, và mưa lớn nhất thường rơi vào tháng 10 đến tháng 12. Chúng tôi đã đọc năm bài báo về các đợt ngập tháng 10/2022, tháng 10/2023, tháng 11/2024 và tháng 11/2025. Các đường trung tâm được nhắc nhiều nhất: Nguyễn Văn Linh (khoảng 0,5 m vào tháng 11/2025), các hẻm đường Trưng Nữ Vương ở Hải Châu (có nơi hơn 1 m vào tháng 11/2024) và Khe Cạn ở Thanh Khê (40–50 cm vào tháng 10/2022). Báo cũng nhắc một phần Hòa Xuân và đường ven biển ở Sơn Trà năm 2022. Không bài nào nhắc An Thượng hay Mỹ An, nhưng điều đó không có nghĩa là các đường ở đây không ngập. Hãy hỏi hàng xóm năm ngoái nước lên tới đâu, tìm vệt nước trên tường tầng trệt, và thuê từ tầng hai trở lên nếu bạn ở đây vào mùa mưa.",
      },
      {
        title: "Phường ghi trong hợp đồng có thể mang tên khác",
        text: "Từ ngày 1/7/2025, Đà Nẵng không còn cấp quận và các phường rộng hơn trước. Mỹ An, An Thượng, Khuê Mỹ và Hòa Hải đều thuộc phường Ngũ Hành Sơn. Phước Mỹ và phần phía nam của quận Sơn Trà cũ thuộc phường An Hải. Phía bắc, quanh Thọ Quang và Mân Thái, là phường Sơn Trà. Trung tâm Hải Châu chia thành phường Hải Châu và phường Hòa Cường. Người dân, bản đồ và tin đăng vẫn dùng tên cũ, nên bạn cần biết cả hai.",
        linkLabel: "Xem danh sách phường cũ và mới",
      },
      {
        title: "Chọn theo cách bạn sống",
        items: [
          "Mới đến và làm việc từ xa: An Thượng hoặc Mỹ An.",
          "Đường yên mà vẫn gần biển: các đường nhánh ở Sơn Trà (Phước Mỹ), hoặc khu dân cư Mỹ An.",
          "Không đi xe máy: An Thượng hoặc Mỹ An. Ở Hải Châu bạn đi bộ được tới cửa hàng, nhưng không đi bộ ra biển được.",
          "Thích phố xá và món ăn địa phương: Hải Châu.",
          "Có con nhỏ, cần nhà nguyên căn hoặc sân vườn: Hòa Hải, FPT City, Hòa Xuân hoặc Sơn Trà. Hãy chọn trường trước, rồi mới chọn khu.",
          "Giá thuê thấp nhất: so sánh FPT City, Hòa Xuân và Thanh Khê trong bảng ở trên, và cộng thêm chi phí xe máy.",
        ],
      },
      {
        title: "Kiểm tra con đường, không chỉ khu vực",
        items: [
          "Đến hai lần: một lần buổi tối và một lần sáng ngày thường. Karaoke, quán bar, công trường hay ngã tư đông xe có thể làm một khu yên tĩnh khác hẳn chỉ sau một con đường.",
          "Làm việc tại nhà? Hãy hỏi tòa nhà dùng nhà mạng nào (cáp quang VNPT, Viettel hoặc FPT là phổ biến), và đo tốc độ, gọi thử video ngay khi xem nhà.",
          "Đi bộ đến quán cà phê, siêu thị, nhà thuốc và coworking gần nhất mà bạn sẽ thực sự dùng, và tính thời gian.",
          "Có con nhỏ: kiểm tra quãng đường đến trường, có vỉa hè không và giao thông giờ đưa đón đông đến đâu.",
          "Nhìn ra cửa sổ và lô đất bên cạnh: đất trống hôm nay có thể thành công trường năm sau.",
        ],
      },
      {
        title: "Nhà cho thuê theo khu vực",
        items: [
          { label: "Căn hộ 1 phòng ngủ ở An Thượng và Mỹ An" },
          { label: "Căn hộ 1 phòng ngủ ở Sơn Trà" },
          { label: "Căn hộ 2 phòng ngủ ở Hải Châu" },
          { label: "Nhà ở Hòa Hải và FPT City" },
          { label: "Nhà gần biển ở tất cả các khu" },
        ],
      },
      {
        title: "Nguồn",
        items: [
          { label: "Nghị quyết 1659/NQ-UBTVQH15 về các phường của Đà Nẵng (Xây dựng chính sách, Chính phủ)", note: "Phường mới gồm những phường cũ nào, áp dụng từ ngày 1/7/2025" },
          { label: "Đợt ngập ngày 3/11/2025 (Sài Gòn Giải Phóng)", note: "Nguyễn Văn Linh, Hòa Khánh, Hòa Xuân" },
          { label: "Đợt ngập ngày 5/11/2024 (Sài Gòn Giải Phóng)", note: "Trưng Nữ Vương và các đường trung tâm khác" },
          { label: "Đợt ngập ngày 13/10/2023 (Pháp Luật TP.HCM)", note: "Hải Châu, Thanh Khê và Liên Chiểu" },
          { label: "Đợt ngập ngày 14/10/2022 (Nhân Dân)", note: "Độ sâu theo từng đường ở Thanh Khê và Hải Châu" },
          { label: "Đợt ngập ngày 15/10/2022 (Nhân Dân)", note: "Đường ven biển Sơn Trà, Hải Châu và Thanh Khê" },
        ],
      },
      {
        title: "Câu hỏi thường gặp",
        items: [
          {
            question: "Người nước ngoài mới đến nên ở khu nào tại Đà Nẵng?",
            answer:
              "An Thượng và Mỹ An là nơi dễ bắt đầu nhất: quán cà phê, coworking, nhà hàng và biển Mỹ Khê đều đi bộ được, nên những tuần đầu bạn chưa cần xe máy. Nếu được, hãy thuê ngắn hạn trước, rồi xem Sơn Trà hoặc Hải Châu khi đã quen thành phố.",
          },
          {
            question: "Thuê dài hạn thì An Thượng hay Sơn Trà tốt hơn?",
            answer:
              "Sơn Trà hợp với đa số người ở từ sáu tháng, muốn con đường dân cư yên hơn gần biển và không ngại đi xe tới quán cà phê. An Thượng hợp với người muốn đi bộ tới mọi nơi và dễ giao lưu. Hãy so giá rao hôm nay của hai khu, rồi ghé từng khu vào buổi tối và quyết định theo tiếng ồn.",
          },
          {
            question: "Khu nào ở Đà Nẵng yên tĩnh mà vẫn gần biển?",
            answer:
              "Hãy xem các đường nhánh ở Sơn Trà (Phước Mỹ) và các đường dân cư ở Mỹ An, cách đường ven biển và các quán bar ở An Thượng một, hai con đường. Hòa Hải còn yên hơn, nhưng bạn sẽ phải đi xe tới hầu hết mọi nơi.",
          },
          {
            question: "Khu nào ở Đà Nẵng an toàn nhất cho người nước ngoài?",
            answer:
              "Không có một khu an toàn nhất. Đà Nẵng thường được xem là thành phố yên bình, và vấn đề người mới đến hay nhắc nhất là giao thông và trộm vặt như giật điện thoại, không phải tội phạm bạo lực. Mức an toàn và thoải mái thay đổi theo từng con đường, vì vậy hãy đánh giá chính con đường đó: ánh sáng, giao thông, an ninh tòa nhà và cảm giác vào buổi tối.",
          },
          {
            question: "Người làm việc từ xa nên ở đâu tại Đà Nẵng để yên tĩnh và có internet tốt?",
            answer:
              "Mỹ An và An Thượng có quán cà phê và coworking trong tầm đi bộ; các đường dân cư ở Sơn Trà và khu phía nam yên tĩnh hơn. Ở khu nào thì internet cũng tùy tòa nhà, vì vậy hãy thử kết nối khi xem nhà thay vì dựa vào tiếng tăm của khu.",
          },
          {
            question: "Các gia đình thường sống ở đâu tại Đà Nẵng?",
            answer:
              "Các gia đình thường xem Hòa Hải, FPT City và Hòa Xuân vì có nhà nguyên căn và rộng rãi, khu dân cư Sơn Trà vì gần biển, hoặc Hải Châu để gần dịch vụ. Khoảng cách đến trường thường là yếu tố quyết định.",
          },
          {
            question: "An Thượng thuộc Sơn Trà hay Ngũ Hành Sơn?",
            answer:
              "An Thượng thuộc Ngũ Hành Sơn. Trước đây khu này nằm trong phường Mỹ An, quận Ngũ Hành Sơn; từ ngày 1/7/2025 là phường Ngũ Hành Sơn. Sơn Trà nằm ở phía bắc An Thượng.",
          },
        ],
      },
    ],
  },

  visas: {
    title: "Visa & lưu trú hợp pháp tại Việt Nam ({year})",
    hubLabel: "Visa & lưu trú",
    summary:
      "Hướng dẫn thực tế cho chuyến ngắn ngày và lưu trú dài hơn — cùng các nguồn chính thức để kiểm tra quy định áp dụng cho quốc tịch của bạn.",
    description:
      "Lưu ý thực tế về visa và lưu trú cho người nước ngoài ở Đà Nẵng: liên kết e-visa chính thức, kiểm tra theo quốc tịch, đăng ký tạm trú và tiến độ tìm nhà.",
    heroAlt: "Đường chân trời Đà Nẵng và cầu Rồng lúc hoàng hôn",
    blocks: [
      {
        text: "Quy định về visa và cư trú thay đổi theo thời gian. Trang này chỉ là định hướng thực tế để bạn lên kế hoạch tìm nhà — không phải tư vấn nhập cảnh. Hãy luôn xác nhận với nguồn chính thức của chính phủ hoặc một đại lý visa đáng tin cậy trước khi dựa vào bất kỳ hướng nào.",
      },
      {
        title: "Các bài liên quan",
        text: "Đăng ký tạm trú, thẻ tạm trú và thời hạn hợp đồng thuê đều liên quan đến visa của bạn. Hãy bắt đầu với cách đăng ký địa chỉ, rồi xem ai đủ điều kiện xin thẻ tạm trú.",
        linkLabel: "Đọc hướng dẫn đăng ký tạm trú",
      },
      {
        title: "Kiểm tra bạn cần gì theo quốc tịch",
        text: "Hãy bắt đầu từ cổng e-visa chính thức của Việt Nam. Tại đó bạn có thể nộp đơn e-visa, kiểm tra tình trạng hồ sơ và xem quy định nhập cảnh hiện hành của chính phủ. Một số quốc tịch còn được miễn visa cho thời gian ngắn — danh sách đó và thời gian được phép thay đổi theo thời gian, vì vậy hãy kiểm tra trên các trang chính thức thay vì diễn đàn.",
        linkLabel: "Mở cổng e-visa chính thức của Việt Nam",
      },
      {
        title: "Bạn được ở bao lâu: miễn visa và e-visa",
        items: [
          "Miễn visa 45 ngày đến hết 14/3/2028: Đan Mạch, Phần Lan, Pháp, Đức, Ý, Nhật Bản, Na Uy, Nga, Hàn Quốc, Tây Ban Nha, Thụy Điển và Vương quốc Anh.",
          "Miễn visa 45 ngày đến hết 14/8/2028, cho mục đích du lịch: Bỉ, Bulgaria, Croatia, Séc, Hungary, Luxembourg, Hà Lan, Ba Lan, Romania, Slovakia, Slovenia và Thụy Sĩ.",
          "Các diện miễn visa khác từ 14 đến 90 ngày, chủ yếu cho hộ chiếu Đông Nam Á. Hãy xem trường hợp của bạn trong danh sách chính thức bên dưới.",
          "Mọi quốc tịch đều có thể xin e-visa tối đa 90 ngày: $25 cho một lần nhập cảnh, $50 cho nhiều lần. Thời gian xử lý thường là 3–5 ngày làm việc.",
          "Muốn ở lâu hơn thời hạn miễn visa? Hãy xin e-visa trước khi lên đường.",
        ],
      },
      {
        title: "Các nguồn chính thức nên lưu lại",
        items: [
          {
            label: "Cổng e-visa Việt Nam (nộp hồ sơ & kiểm tra tình trạng)",
            note: "Cục Quản lý xuất nhập cảnh — hãy dùng trang này, không dùng các trang thương mại giả mạo giống hệt",
          },
          {
            label: "Địa chỉ hệ thống e-visa chính thức thay thế",
            note: "Cũng được hệ thống xuất nhập cảnh / cửa khẩu sử dụng",
          },
          {
            label: "Trang du lịch Việt Nam: miễn visa và lệ phí e-visa (tiếng Anh)",
            note: "Danh sách đầy đủ các nước được miễn visa, kèm thời gian lưu trú và điều kiện",
          },
        ],
      },
      {
        title: "Mẹo về e-visa (thực tế)",
        items: [
          "Chỉ nộp hồ sơ trên các cổng .gov.vn chính thức — các trang “hỗ trợ e-visa” bên thứ ba thường thu phí cao và có thể xử lý hồ sơ sai sót.",
          "Thông tin hộ chiếu phải khớp chính xác; hộ chiếu nên còn hạn ít nhất 6 tháng khi bạn nhập cảnh.",
          "Hãy lưu mã hồ sơ và file PDF e-visa đã được duyệt trước khi lên đường.",
          "Nếu quốc tịch của bạn được miễn visa ngắn hạn, vẫn cần kiểm tra xem thời gian lưu trú dự định có dài hơn thời hạn được miễn hay không.",
        ],
      },
      {
        title: "Đăng ký tạm trú (hầu như mọi trường hợp lưu trú)",
        text: "Người nước ngoài ở Việt Nam nhìn chung phải được đăng ký tại nơi lưu trú (khai báo tạm trú). Khách sạn và nhiều chủ nhà cho thuê ngắn ngày làm việc này tự động. Khi bạn thuê căn hộ, chủ nhà hoặc ban quản lý tòa nhà thường sẽ đăng ký cho bạn với công an phường — trong vòng 12 giờ kể từ khi bạn đến, hoặc 24 giờ ở vùng sâu, vùng xa. Bạn thường phải cung cấp bản sao hộ chiếu, giấy tờ visa/nhập cảnh và địa chỉ căn hộ. Hãy hỏi môi giới hoặc chủ nhà ai sẽ lo việc đăng ký trước khi bạn kéo vali tới.",
      },
      {
        title: "Điều cần biết khi thuê dài hạn",
        items: [
          "Việc đăng ký thường do chủ nhà / môi giới / ban quản lý tòa nhà đảm nhận — hãy xác nhận bằng văn bản nếu có thể.",
          "Lưu bản mềm trang thông tin hộ chiếu, visa/e-visa và dấu nhập cảnh hoặc bản ghi nhập cảnh.",
          "Nếu bạn chuyển sang căn hộ khác, thường phải cập nhật đăng ký tại địa chỉ mới.",
          "Với hầu hết người nước ngoài, việc kiểm tra của công an hiếm khi xảy ra trong sinh hoạt hằng ngày, nhưng đăng ký đúng quy định vẫn là cách tuân thủ thông thường.",
          "“Đã đăng ký tại một địa chỉ” không giống với việc có Thẻ tạm trú (TRC).",
        ],
      },
      {
        title: "Lưu trú dài hơn & Thẻ tạm trú",
        text: "Ở lâu hơn kiểu du lịch / e-visa thường đồng nghĩa với cơ sở pháp lý khác — ví dụ làm việc, đầu tư hoặc bảo lãnh gia đình — thường đi kèm Thẻ tạm trú (TRC). Con đường, hồ sơ và thời gian xử lý khác nhau rất nhiều tùy trường hợp. Với bất cứ điều gì ngoài nhập cảnh du lịch đơn giản, hãy trao đổi sớm với chuyên gia nhập cư uy tín; đừng cho rằng nhiều lần nhập cảnh ngắn liên tiếp tương đương một nền tảng ổn định để thuê dài hạn.",
      },
      {
        title: "Vì sao điều này quan trọng với việc thuê nhà",
        text: "Thời gian lưu trú hợp pháp của bạn ảnh hưởng đến việc bạn nên cam kết hợp đồng thuê bao lâu, cấu trúc tiền cọc mà chủ nhà mong đợi và bạn nên chốt nhà sớm đến mức nào trước khi đến. Hãy để linh hoạt ngày dọn vào khi giấy tờ của bạn vẫn đang trong quá trình xử lý.",
      },
      {
        title: "Các tình huống thường gặp mà mọi người lên kế hoạch",
        items: [
          "Ở ngắn (vài tuần đến vài tháng): ưu tiên hợp đồng linh hoạt hoặc ngắn hạn; kiểm tra căn nào thực sự còn trống cho thời gian của bạn.",
          "Ở nhiều tháng để làm việc từ xa: kết hợp tìm nhà với kế hoạch rời đi hoặc gia hạn rõ ràng, và xác nhận việc đăng ký với chủ nhà.",
          "Có ý định cư trú lâu hơn: hãy trao đổi sớm với chuyên gia về các hướng làm việc/TRC trước khi ký hợp đồng dài hạn.",
          "Đi ra nước ngoài rồi vào lại / gia hạn: quy định và việc thực thi thay đổi — đừng coi những câu chuyện trên diễn đàn là chính sách.",
        ],
      },
      {
        title: "Danh sách kiểm tra thực tế",
        items: [
          "Xác nhận thời gian lưu trú dự định trước khi ký bất cứ thứ gì dài hạn.",
          "Hỏi chủ nhà/môi giới họ cần những giấy tờ gì từ người nước ngoài và ai sẽ nộp khai báo tạm trú.",
          "Lưu bản số và bản giấy của hộ chiếu, e-visa/giấy tờ nhập cảnh và mọi xác nhận đăng ký bạn nhận được.",
          "Nếu ai đó cam kết một “gói” visa kèm nhà ở, hãy yêu cầu chi tiết bằng văn bản và tự kiểm chứng độc lập.",
          "Chúng tôi có thể giúp bạn tìm căn hộ trong cả hai trường hợp — chiến lược nhập cư nên do một cố vấn đúng chuyên môn đảm nhận.",
        ],
      },
      {
        text: "Khi bạn đã rõ ngày tháng và ngân sách, chúng tôi có thể gợi ý những căn hộ phù hợp với thời gian bạn muốn ở — dù là vài tháng hay lâu hơn.",
      },
    ],
  },

  "remote-work": {
    title: "Internet, quán cà phê & coworking",
    hubLabel: "Làm việc & wifi",
    summary:
      "Đà Nẵng phù hợp đến đâu với công việc từ xa: cáp quang tại nhà, thực tế wifi quán cà phê và khi nào nên dùng coworking.",
    description:
      "Làm việc từ xa ở Đà Nẵng: internet tại nhà, wifi quán cà phê, chi phí coworking và lưu ý chọn căn hộ để họp Zoom ổn định.",
    heroAlt: "Một quán cà phê ở Đà Nẵng",
    blocks: [
      {
        text: "Đà Nẵng thực sự thân thiện với công việc từ xa — đặc biệt ở các khu có đông người nước ngoài. Sự khác biệt giữa một thiết lập suôn sẻ và một thiết lập bực mình thường nằm ở chất lượng internet tại nhà, phương án dự phòng và việc căn hộ có đủ yên tĩnh để gọi điện hay không.",
      },
      {
        title: "Chi phí thiết lập làm việc thường gặp",
        rows: [
          { item: "Cáp quang tại nhà (hằng tháng)", note: "Phổ biến ở các khu nhiều người nước ngoài" },
          { item: "SIM data 4G/5G dự phòng", price: "$5–15 / tháng" },
          { item: "Vé coworking theo ngày" },
          { item: "Bàn coworking tự do theo tháng" },
          { item: "Một buổi làm việc ở quán cà phê (gồm một thức uống)" },
        ],
      },
      {
        title: "Wifi quán cà phê so với ở nhà so với coworking",
        items: [
          "Cáp quang tại nhà: lựa chọn mặc định tốt nhất cho các cuộc họp hằng ngày — hãy hỏi môi giới/chủ nhà tốc độ đang lắp đặt và độ ổn định trung bình.",
          "Quán cà phê: tuyệt vời cho sự đa dạng và cộng đồng; chất lượng wifi chênh lệch nhiều. Ổn cho công việc không đồng bộ; rủi ro hơn nếu có nhiều cuộc gọi liên tiếp.",
          "Coworking: đáng dùng nếu bạn cần phòng họp, đường truyền ổn định, in ấn hoặc muốn tách bạch việc và đời sống rõ ràng hơn.",
          "Phương án dự phòng: một eSIM/SIM data địa phương đã cứu nhiều buổi Zoom khi cáp quang của tòa nhà chập chờn.",
        ],
      },
      {
        title: "Lưu ý chọn căn hộ cho người làm việc từ xa",
        items: [
          "Hãy cho chúng tôi biết nếu bạn cần góc bàn làm việc yên tĩnh, điều hòa mạnh ở góc làm việc và cáp quang đã có sẵn.",
          "Căn nhìn ra mặt phố của những con đường cà phê đông đúc có thể rất sôi động — không khí hay nhưng không tốt cho các cuộc gọi.",
          "Tầng cao hoặc phòng hướng sân trong thường yên tĩnh hơn cho các cuộc họp.",
          "Hãy kiểm tra tốc độ sau khi dọn vào và lưu sẵn liên hệ nhà mạng; hỗ trợ tiếng Anh tùy nơi.",
        ],
      },
      {
        title: "Mọi người thường chọn ở đâu",
        text: "Mỹ An / An Thượng vẫn là nơi dễ nhất xét về mật độ quán cà phê và khả năng tiếp cận coworking. Các tuyến ven biển có thể rất tuyệt nếu bạn có thiết lập tại nhà ổn định. Các khu phía nam yên tĩnh hơn phù hợp để làm việc tập trung nếu bạn không ngại di chuyển vào những ngày muốn giao lưu / đi cà phê.",
      },
      {
        title: "Xem danh mục coworking",
        text: "Chúng tôi đang duy trì một danh sách cập nhật, dựa trên cơ sở dữ liệu, về các mô hình coworking và lựa chọn bàn làm việc quanh thành phố — kèm giá và ghi chú theo khu vực.",
        linkLabel: "Mở danh mục coworking",
      },
    ],
  },

  "daily-life": {
    title: "Cuộc sống hằng ngày ở Đà Nẵng năm {year}",
    hubLabel: "Cuộc sống hằng ngày",
    summary:
      "Một tuần thực sự trôi qua thế nào — buổi sáng ở biển, ngày làm việc ở quán cà phê, các ngày mẫu, chuyến đi cuối tuần và những việc nhỏ khi mới ổn định chỗ ở.",
    description:
      "Cuộc sống hằng ngày ở Đà Nẵng cho người nước ngoài: các ngày mẫu có ảnh, thói quen ở biển, chuyến đi Hội An, vòng Sơn Trà, chợ và mẹo khi mới ổn định.",
    heroAlt: "Cuộc sống thường ngày dọc bờ biển Đà Nẵng",
    blocks: [
      {
        text: "Nét quyến rũ của Đà Nẵng không phải là một danh sách điểm tham quan — mà là nhịp sống. Buổi sáng ấm áp, đồ ăn ngon và rẻ, biển gần, và những chuyến đi cuối tuần không cần lên kế hoạch cầu kỳ. Dưới đây là các ngày mẫu bạn có thể làm theo ngay, cùng những chi tiết thực tế giúp cuộc sống ở đây dễ dàng.",
      },
      {
        alt: "Biển Mỹ Khê ở Đà Nẵng trong ánh sáng dịu",
        caption: "Mỹ Khê — bình minh và cuối chiều là thời điểm đẹp nhất.",
      },
      {
        title: "Một ngày trong tuần phù hợp với đa số mọi người: biển, làm việc, biển",
        text: "Bơi hoặc đi bộ sớm khi trời còn mát → một block làm việc ở nhà hoặc quán cà phê → bữa trưa địa phương vài đô → thêm một block làm việc → đi dạo biển, tập gym hoặc yoga → ăn tối ở đâu đó đơn giản. Buổi tối ở các dãy quán cà phê rất xôm tụ; vào sâu hơn vài con phố thì yên tĩnh hơn. Khu phố cụ thể của bạn quan trọng hơn mức trung bình của cả thành phố — đó là lý do chọn khu phù hợp chiếm một nửa lối sống.",
      },
      {
        title: "Sáng ở biển + chiều làm việc với laptop",
        tagline: "Ngày điển hình của người làm việc từ xa mà không cần rời bờ biển.",
        image: { alt: "Các khách sạn ven biển và đường bờ biển ở Đà Nẵng" },
        duration: "Nửa ngày → cả ngày",
        cost: "~$8–20",
        steps: [
          "Đi bộ hoặc bơi lúc bình minh ở biển Mỹ Khê / Sơn Trà (mang dép tông, đừng mang theo đồ giá trị).",
          "Cà phê sữa đá hoặc một ly flat white gần đó — ngồi ngoài trời trước khi trời nóng.",
          "Làm việc bằng cáp quang ở nhà, hoặc ghé quán cà phê nếu bạn muốn có không khí xung quanh.",
          "Bữa trưa muộn: bún / cơm / bánh mì vài đô, hoặc một tô đồ Tây nếu bạn muốn tự thưởng.",
          "Đi dạo biển lần nữa lúc hoàng hôn — đây là lúc Đà Nẵng khiến bạn thấy “đây là lý do chúng ta sống ở đây”.",
        ],
        tip: "Với những ngày nhiều cuộc họp Zoom, hãy đi biển trước rồi dành phần sau cho góc bàn yên tĩnh trong căn hộ.",
        linkLabel: "Cẩm nang khu Bãi biển phía bắc",
      },
      {
        title: "Vòng Sơn Trà bằng xe máy: điểm ngắm cảnh và đường vắng",
        tagline: "Cảnh đẹp, đường vắng hơn và là cách “làm mới” khi thành phố trở nên ồn ào.",
        image: { alt: "Bờ biển và đồi núi Đà Nẵng lúc hoàng hôn vàng" },
        duration: "2–4 giờ",
        cost: "~$5–15 (chủ yếu là tiền xăng nếu bạn đã có xe)",
        steps: [
          "Bắt đầu vào cuối buổi sáng hoặc chiều muộn — cái nóng giữa trưa trên bán đảo là có thật.",
          "Chạy vòng Sơn Trà để ngắm các điểm nhìn; đóng kín đồ ăn vặt (khỉ rất tinh ranh).",
          "Dừng lại uống thứ gì đó lạnh với tầm nhìn đẹp; đừng vội vã ở mọi điểm ngắm cảnh.",
          "Quay lại tuyến ven biển để bơi hoặc ăn tối hải sản.",
        ],
        tip: "Nếu bạn chưa quen giao thông Việt Nam, hãy đi cùng một người bạn trước hoặc đi Grab lên rồi đi bộ từng đoạn ngắn.",
        linkLabel: "Thêm ý tưởng hoạt động ngoài trời trong danh mục hoạt động",
      },
      {
        title: "Chuyến đi Hội An trong ngày: phố đèn lồng, đồ ăn và nhịp sống chậm",
        tagline: "Phố đèn lồng, nhịp sống chậm hơn, đồ ăn tuyệt vời — vẫn kịp về nhà ăn tối nếu bạn muốn.",
        image: {
          alt: "Những ngôi nhà vàng bên sông ở Phố cổ Hội An",
          credit: "Ảnh: Steffen Schmitz / Wikimedia Commons (CC BY-SA 4.0)",
        },
        duration: "Cả ngày (hoặc qua đêm)",
        cost: "~$25–60 / người tùy phương tiện + bữa ăn",
        steps: [
          "Rời Đà Nẵng vào cuối buổi sáng bằng Grab, xe buýt hoặc tài xế riêng (khoảng 45 phút).",
          "Dạo phố cổ trước khi đông khách đèn lồng — cà phê, tiệm may, lối đi dọc sông.",
          "Bữa trưa thong thả: cao lầu, bánh bao bánh vạc, hoặc một quán hải sản ven sông.",
          "Ở lại đến giờ lên đèn lồng nếu bạn thích không khí đó, hoặc về trước giờ tắc đường muộn nhất.",
          "Có thể ở qua đêm nếu bạn muốn một cuối tuần chậm rãi, không phải vội theo ánh sáng.",
        ],
        tip: "Ngày thường yên tĩnh hơn cuối tuần; mang theo một lớp áo mỏng cho gió sông buổi tối.",
        linkLabel: "Xem các mục đi trong ngày trong danh mục",
      },
      {
        title: "Buổi tối trong thành phố: sông Hàn và cầu Rồng",
        tagline: "Khi bạn muốn năng lượng đô thị thay vì bãi cát.",
        image: { alt: "Cầu Rồng ở Đà Nẵng thắp sáng về đêm" },
        duration: "Buổi tối",
        cost: "~$10–30 / người",
        steps: [
          "Đi Grab đến khu Hải Châu / sông Hàn trước lúc hoàng hôn.",
          "Dạo bờ sông, ngắm người qua lại và thưởng thức đồ ăn vặt ở các quầy hàng rong.",
          "Xem cầu Rồng phun lửa và phun nước: thường vào 21 giờ thứ Sáu, thứ Bảy và Chủ nhật, kéo dài khoảng 15 phút. Một số dịp lễ có thêm đêm diễn.",
          "Ăn tối gần đó — từ quán địa phương ghế nhựa đến nhà hàng bên sông đẹp hơn.",
          "Về nhà bằng Grab dễ dàng; không cần tự lái nếu bạn đã vui hơi quá.",
        ],
        tip: "Hãy kết hợp với một nơi ở yên tĩnh gần biển để bạn có cả hai nhịp sống trong một tuần.",
        linkLabel: "Cẩm nang khu Hải Châu",
      },
      {
        title: "Sáng đi chợ và nấu ăn ở nhà: cách ổn định ít tốn kém",
        tagline: "Cách rẻ nhất và “địa phương” nhất để cảm thấy mình đã ổn định.",
        image: {
          alt: "Rau xanh tươi ở một quầy hàng trong chợ sáng Việt Nam",
          credit: "Ảnh: Takeaway / Wikimedia Commons (CC BY-SA 3.0)",
        },
        duration: "2–3 giờ",
        cost: "~$5–15 cho một mẻ đồ đầy đủ",
        steps: [
          "Đi sớm — chợ mát hơn và rau thơm ngon hết trước.",
          "Chỉ tay, mỉm cười và học vài con số; cân và túi nhỏ sẽ xuất hiện rất nhanh.",
          "Mua trái cây, rau xanh, trứng, đậu phụ và một món ăn liền cho bữa sáng.",
          "Về nhà pha cà phê và nấu một bữa đơn giản — đây là cách giữ chi phí hằng tháng thấp.",
        ],
        tip: "Hãy giữ một ít đồ nhập khẩu quen thuộc từ siêu thị; đừng cố thay thế mọi thứ ngay từ ngày đầu.",
        linkLabel: "Xem ví dụ giá thực phẩm & đồ ăn",
      },
      {
        title: "Giá sinh hoạt hằng ngày thường gặp ở Đà Nẵng",
        rows: [
          { item: "Một mẻ trái cây / rau ở chợ" },
          { item: "Bữa tối vỉa hè cho một người" },
          { item: "Một buổi / một ngày gym" },
          { item: "Một buổi học lướt sóng" },
          { item: "Một buổi yoga lẻ" },
          { item: "Cắt tóc (tiệm địa phương → salon expat)" },
          { item: "Massage (60–90 phút)" },
        ],
        footnote: "Đây là mức tham khảo tính bằng đô la Mỹ để lên kế hoạch, không phải báo giá; giá thay đổi theo nơi và theo mùa. Nhiều ý tưởng hoạt động hơn kèm giá có trong danh mục hoạt động.",
      },
      {
        title: "Khi mới ổn định: đi lại, tiền mặt và đồ dùng trong nhà",
        items: [
          "Grab và Google Maps đáp ứng hầu hết các chuyến đi; thuê một chiếc xe máy sẽ mở ra thành phố thực sự.",
          "ATM và thẻ dùng được rộng rãi — nhưng vẫn nên giữ ít tiền mặt cho chợ và các quầy nhỏ.",
          "Các ứng dụng giao hàng lo đồ ăn và thực phẩm ở những khu đông dân cư hơn.",
          "Hãy chuẩn bị sớm một bộ đồ dùng gia đình nhỏ: ổ cắm chuyển đổi, cách chống muỗi, thói quen giặt giũ, đặt nước giao tận nhà.",
          "Hỏi chủ nhà ai sẽ lo việc đăng ký tạm trú khi bạn dọn vào.",
        ],
      },
      {
        title: "Chọn căn hộ theo nếp sinh hoạt của bạn",
        items: [
          "Đi dạo biển là điều không thể thiếu? Hãy ưu tiên điều đó — không phải con phố cà phê ồn ào nhất.",
          "Thường họp quốc tế muộn? Ưu tiên yên tĩnh và cáp quang ổn định.",
          "Đi cùng gia đình / ở lâu? Hãy xem sớm về không gian, thang máy và những con phố yên tĩnh phía nam hoặc nội địa.",
          "Chúng tôi lọc nhà theo cảm giác bạn muốn mỗi tuần — không chỉ theo một con số tiền thuê.",
        ],
      },
      {
        title: "Tiếp tục khám phá",
        text: "Danh mục hoạt động là nơi chúng tôi liên tục bổ sung các lựa chọn lướt sóng, sức khỏe, ẩm thực và đi trong ngày kèm giá tham khảo. Hãy kết hợp với cẩm nang khu vực khi bạn chọn nơi ở.",
        linkLabel: "Mở danh mục hoạt động",
      },
      {
        title: "Câu hỏi thường gặp",
        items: [
          {
            question: "Khu nào ở Đà Nẵng hợp với cuộc sống hằng ngày của người nước ngoài?",
            answer:
              "Tùy nếp sinh hoạt của bạn. An Thượng và Mỹ An có quán cà phê, coworking và biển trong tầm đi bộ. Sơn Trà (Phước Mỹ) êm hơn và gần biển. Hải Châu là trung tâm bên sông Hàn. Cẩm nang khu vực của chúng tôi so sánh các khu kèm giá thuê đang đăng.",
          },
          {
            question: "An Thượng hay Sơn Trà hợp để ở hằng ngày hơn?",
            answer:
              "Chọn An Thượng nếu bạn thích khu đông vui, đi bộ được, nhiều quán cà phê và nhà hàng quốc tế. Chọn Sơn Trà nếu bạn thích phố yên tĩnh và buổi sáng ra biển. Ở cả hai khu, hãy đến đúng con phố đó vào buổi tối trước khi ký, vì tiếng ồn khác nhau theo từng đoạn phố.",
          },
          {
            question: "Làm việc từ xa nên ở trung tâm hay gần biển?",
            answer:
              "Mỹ An và An Thượng gần biển có nhiều quán cà phê và coworking hướng đến người nước ngoài. Hải Châu có dịch vụ đô thị, văn phòng và đồ ăn địa phương, đi Grab một đoạn ngắn là tới biển. Với các cuộc gọi, đường cáp quang riêng và một phòng yên tĩnh quan trọng hơn tên quận.",
          },
          {
            question: "Tôi có cần xe máy ở Đà Nẵng không?",
            answer:
              "Không, nếu bạn ở gần những nơi hay lui tới: Grab đáp ứng hầu hết các chuyến đi. Xe máy tiện hơn ở các khu phía nam và khi đi chơi xa. Để đi xe hợp pháp, bạn cần bằng lái xe máy của nước mình kèm giấy phép lái xe quốc tế cấp theo Công ước 1968, hoặc bằng lái Việt Nam. Giấy phép quốc tế do Mỹ, Canada, Úc và New Zealand cấp theo Công ước 1949 nên không có giá trị ở đây. Hãy kiểm tra cả việc bảo hiểm có chi trả khi đi xe máy.",
          },
        ],
      },
    ],
  },
};
