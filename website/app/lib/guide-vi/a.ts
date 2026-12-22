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
          { item: "Tiền xăng nếu dùng nhẹ mỗi tuần", price: "$15–30 / tháng" },
          { item: "Xe ôm quãng ngắn" },
        ],
      },
      {
        title: "Biển, thể thao & giải trí",
        rows: [
          { item: "Học lướt sóng (nhóm / buổi làm quen)", note: "Khu Mỹ Khê / Sơn Trà" },
          { item: "Thuê ván lướt sóng (nửa ngày)" },
          { item: "Một buổi yoga lẻ" },
          { item: "Thẻ phòng gym", price: "$20–45 / tháng" },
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
    title: "Nên ở khu nào tại Đà Nẵng năm {year}",
    hubLabel: "Khu vực nên ở",
    summary:
      "Dải biển, khu nhiều quán cà phê, trung tâm thành phố hay vùng nội địa yên tĩnh hơn — cảm nhận thực tế của từng khu vực chính.",
    description:
      "Cẩm nang các khu vực ở Đà Nẵng cho người nước ngoài: Mỹ An, An Thượng, Sơn Trà, Hải Châu, FPT / Hòa Hải và khu nào hợp với ai.",
    heroAlt: "Toàn cảnh biển Mỹ Khê và đường bờ biển Đà Nẵng nhìn từ trên cao",
    blocks: [
      {
        text: "Đà Nẵng không chỉ có một “vibe”. Chỉ cách vài cây số, mức độ ồn ào, số lượng quán cà phê, khoảng cách ra biển và cảm giác “expat” trong sinh hoạt hằng ngày đã khác hẳn. Hãy xem đây là phần định hướng ngắn — sau đó đọc cẩm nang từng khu để biết khoảng giá thuê và chi tiết.",
      },
      {
        title: "Chọn theo hoàn cảnh của bạn",
        text: "Đi cùng con nhỏ, đang cân nhắc Hội An, hay bối rối vì tên phường mới? Những bài này đi sâu hơn.",
        linkLabel: "So sánh Đà Nẵng và Hội An",
      },
      {
        title: "Mỹ An & An Thượng",
        text: "Điểm dừng chân đầu tiên kinh điển của người làm việc từ xa: quán cà phê đi bộ tới được, đồ ăn kiểu Tây, coworking gần đó, và nhịp sống dễ chịu giữa ngày làm việc với laptop và buổi tối ở biển. Đông và quốc tế hơn — rất hợp nếu bạn muốn nhanh chóng có cộng đồng; kém lý tưởng nếu bạn muốn cuộc sống yên tĩnh kiểu khu dân cư Việt Nam.",
        linkLabel: "Xem cẩm nang khu Bãi biển phía nam / An Thượng",
      },
      {
        title: "Sơn Trà / bãi biển phía bắc",
        text: "Cuộc sống hướng ra biển nhiều hơn, bãi cát dài hơn, nhịp sống ven biển chậm hơn một chút so với những dãy quán cà phê đông đúc nhất. Hợp với người muốn buổi sáng gần mặt nước và không cần mọi tiện ích ngay trước cửa.",
        linkLabel: "Xem cẩm nang khu Bãi biển phía bắc / Sơn Trà",
      },
      {
        title: "Hải Châu / trung tâm thành phố",
        text: "Gần sông Hàn, chợ và nhịp sống đô thị Việt Nam thường nhật. Ít “nghỉ dưỡng biển” hơn mà đô thị hơn. Hợp với người thích đi dạo phố, ăn món địa phương và ở gần dịch vụ — đổi lại là ít cảm giác sống kiểu biển ngay trước nhà hơn.",
        linkLabel: "Xem cẩm nang khu Hải Châu",
      },
      {
        title: "FPT / Hòa Hải & khu phía nam yên tĩnh hơn",
        text: "Rộng rãi hơn, nhiều khu mới, nhịp sống chậm hơn. Được ưa chuộng cho người ở dài hạn và gia đình muốn giá tốt, đường phố yên tĩnh. Bạn sẽ phụ thuộc nhiều hơn vào xe máy hoặc Grab để đi cà phê hay ra biển.",
        linkLabel: "Xem cẩm nang khu FPT / Hòa Hải",
      },
      {
        title: "Cách chọn nhanh",
        items: [
          "Muốn nhiều quán cà phê + dễ giao lưu? Bắt đầu từ Mỹ An / An Thượng.",
          "Muốn buổi sáng ra biển là chính? Hãy xem Sơn Trà / các tuyến ven biển.",
          "Muốn sống kiểu thành phố địa phương? Cân nhắc Hải Châu.",
          "Muốn không gian rộng / thuê dài hạn / yên tĩnh hơn? Hãy xem khu phía nam hoặc các vùng nội địa.",
          "Chưa chắc? Hãy cho chúng tôi biết ngân sách và nhu cầu làm việc tại nhà — chúng tôi sẽ lọc danh sách cho bạn.",
        ],
      },
      {
        title: "An Thượng hay Sơn Trà?",
        text: "Cả hai đều ở phía biển của sông Hàn và cách nhau vài phút, nên khác biệt nằm ở nhịp sống hằng ngày. An Thượng là khu phố nhỏ dày đặc quán cà phê, nhà hàng kiểu Tây, phòng gym và quán bar: bạn có thể sống không cần xe máy, dễ làm quen, nhưng buổi tối ồn hơn và đông khách du lịch hơn. Sơn Trà (Phước Mỹ và các con đường phía bắc về hướng bán đảo) mang tính khu dân cư và gần biển hơn, nhiều hàng xóm người Việt, nhiều đoạn yên tĩnh hơn và ít tiện ích ngay trước cửa hơn. Tháng đầu tiên, nhiều người thấy An Thượng dễ hơn; nếu thuê dài hạn ở con phố yên hơn, Sơn Trà rất đáng đi xem. Bảng giá thuê trên trang này cho thấy giá chào thuê hiện tại của từng khu.",
        linkLabel: "Xem cẩm nang khu Sơn Trà",
      },
      {
        title: "Bên sông hay bên biển?",
        text: "Hải Châu, bờ tây sông Hàn, là thành phố của công việc thường ngày: chợ, ngân hàng, bệnh viện, cơ quan nhà nước và quán ăn địa phương đều gần, bờ sông hợp để đi dạo buổi tối, và ra biển mất 10–15 phút. Phía biển (Sơn Trà, Mỹ An, Ngũ Hành Sơn) đổi một phần tiện lợi đô thị lấy không khí biển và buổi sáng bên bờ nước. Hơi muối làm đồ điện tử, xe máy và đồ kim loại nhanh hỏng hơn, và các tòa nhà sát biển hứng nhiều gió hơn mùa bão, nên khi xem nhà hãy để ý gỉ sét và ẩm mốc.",
      },
      {
        title: "Kiểm tra con phố, không chỉ khu vực",
        items: [
          "Đến hai lần: một lần buổi tối và một lần sáng ngày thường. Karaoke, quán bar, công trường hay ngã tư đông xe có thể làm một khu yên tĩnh khác hẳn chỉ qua một con phố.",
          "Làm việc tại nhà? Hãy hỏi tòa nhà dùng nhà mạng nào (cáp quang VNPT, Viettel hoặc FPT là phổ biến), và đo tốc độ, gọi thử video ngay khi xem nhà.",
          "Đi bộ đến quán cà phê, siêu thị, nhà thuốc và coworking gần nhất mà bạn sẽ thực sự dùng, và tính thời gian.",
          "Hỏi chủ nhà hoặc hàng xóm con phố có ngập vào mùa mưa không (khoảng tháng 10 đến tháng 12).",
          "Có con nhỏ: kiểm tra quãng đường đến trường, có vỉa hè không và giao thông giờ đưa đón đông đến đâu.",
          "Nhìn ra cửa sổ và căn bên cạnh: một bãi đất trống hôm nay có thể thành công trường năm sau.",
        ],
      },
      {
        title: "Câu hỏi thường gặp",
        items: [
          {
            question: "Khu nào ở Đà Nẵng an toàn nhất cho người nước ngoài?",
            answer:
              "Không có một khu an toàn nhất. Đà Nẵng thường được xem là thành phố yên bình, và vấn đề người mới đến hay nhắc nhất là giao thông và trộm vặt như giật điện thoại, không phải tội phạm bạo lực. Mức an toàn và thoải mái thay đổi theo từng con phố, vì vậy hãy đánh giá chính con phố đó: ánh sáng, giao thông, an ninh tòa nhà và cảm giác vào buổi tối.",
          },
          {
            question: "Người làm việc từ xa nên ở đâu tại Đà Nẵng để yên tĩnh và có internet tốt?",
            answer:
              "Mỹ An và An Thượng có quán cà phê và coworking trong tầm đi bộ; các con phố dân cư ở Sơn Trà và khu phía nam yên tĩnh hơn. Ở khu nào thì internet cũng tùy tòa nhà, vì vậy hãy thử kết nối khi xem nhà thay vì dựa vào tiếng tăm của khu.",
          },
          {
            question: "Thuê dài hạn thì An Thượng hay Sơn Trà tốt hơn?",
            answer:
              "An Thượng hợp với người muốn mọi thứ trong tầm đi bộ và có không khí giao lưu. Sơn Trà hợp với người muốn con phố yên hơn, gần biển và không ngại chạy xe đi cà phê. Hãy xem cả hai vào đúng khung giờ bạn thường ở nhà.",
          },
          {
            question: "Các gia đình thường sống ở đâu tại Đà Nẵng?",
            answer:
              "Các gia đình thường chọn khu phía nam yên tĩnh (FPT City, Hòa Hải) và khu dân cư Sơn Trà vì rộng rãi, đường phố yên hơn, hoặc Hải Châu để gần dịch vụ. Khoảng cách đến trường thường là yếu tố quyết định.",
          },
        ],
      },
      {
        title: "Bước tiếp theo",
        items: [
          "Mở cẩm nang từng khu để xem giá thuê tham khảo, bản đồ và tiện ích xung quanh.",
          "Hãy đến vào đúng khung giờ bạn sẽ thực sự sống ở đó — buổi tối trên phố cà phê khác hẳn một sáng thứ Ba yên ắng.",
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
            label: "Đại sứ quán Việt Nam (Hoa Kỳ) — thông tin e-visa & miễn visa",
            note: "Tổng quan hữu ích về việc mở rộng e-visa và miễn visa đơn phương — vẫn cần xác nhận quy định hiện hành cho hộ chiếu của bạn",
          },
        ],
      },
      {
        title: "Mẹo về e-visa (thực tế)",
        items: [
          "Chỉ nộp hồ sơ trên các cổng .gov.vn chính thức — các trang “hỗ trợ e-visa” bên thứ ba thường thu phí cao và có thể xử lý hồ sơ sai sót.",
          "Thông tin hộ chiếu phải khớp chính xác; hộ chiếu nên còn hạn ít nhất khoảng 6 tháng sau thời gian lưu trú dự kiến khi có yêu cầu.",
          "Hãy lưu mã hồ sơ và file PDF e-visa đã được duyệt trước khi lên đường.",
          "Nếu quốc tịch của bạn được miễn visa ngắn hạn, vẫn cần kiểm tra xem thời gian lưu trú dự định có dài hơn thời hạn được miễn hay không.",
        ],
      },
      {
        title: "Đăng ký tạm trú (hầu như mọi trường hợp lưu trú)",
        text: "Người nước ngoài ở Việt Nam nhìn chung phải được đăng ký tại nơi lưu trú (khai báo tạm trú). Khách sạn và nhiều chủ nhà cho thuê ngắn ngày làm việc này tự động. Khi bạn thuê căn hộ, chủ nhà hoặc ban quản lý tòa nhà thường sẽ đăng ký cho bạn với công an phường — thường trong khoảng 24 giờ sau khi bạn dọn vào. Bạn thường phải cung cấp bản sao hộ chiếu, giấy tờ visa/nhập cảnh và địa chỉ căn hộ. Hãy hỏi môi giới hoặc chủ nhà ai sẽ lo việc đăng ký trước khi bạn kéo vali tới.",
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
          "Xem cầu Rồng phun lửa/nước nếu lịch trùng (thường là cuối tuần — hãy xác nhận tại chỗ).",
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
              "Không, nếu bạn ở gần những nơi hay lui tới: Grab đáp ứng hầu hết các chuyến đi. Xe máy tiện hơn ở các khu phía nam và khi đi chơi xa. Hãy kiểm tra bằng lái có giá trị ở Việt Nam và bảo hiểm có chi trả khi đi xe máy.",
          },
        ],
      },
    ],
  },
};
