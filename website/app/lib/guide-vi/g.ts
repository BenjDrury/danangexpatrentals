import type { GuideVi } from "../living-guide.vi";
import { ELECTRICITY, ELECTRICITY_SOURCES } from "./f";

export const GUIDE_VI_G: GuideVi = {
  "rent-a-house": {
    title: "Thuê nhà nguyên căn hoặc biệt thự ở Đà Nẵng ({year}): giá thuê, khu vực và những điều cần kiểm tra",
    hubLabel: "Nhà nguyên căn và biệt thự",
    summary:
      "Giá thuê nhà và biệt thự theo số phòng ngủ hôm nay, nên tìm ở đâu và cần kiểm tra gì ở cả căn nhà trước khi ký.",
    description:
      "Cách thuê nhà nguyên căn hoặc biệt thự ở Đà Nẵng: giá cập nhật theo số phòng ngủ, khu vực cho gia đình, thuê dài hạn và theo tháng, hồ bơi và những điều cần kiểm tra trước khi ký.",
    heroAlt: "Các tòa chung cư và đường phố Đà Nẵng nhìn từ trên cao",
    blocks: [
      {
        text: "Nhà nguyên căn ở Đà Nẵng thường là nhà ống hai đến bốn tầng, nằm ở mặt tiền hoặc trong kiệt. Biệt thự nằm trên lô đất rộng hơn, thường có sân vườn, chỗ đậu xe hoặc hồ bơi, và giá cao hơn. Cả hai cho bạn không gian và lối vào riêng. Bạn cũng phải trông coi nhiều thứ hơn so với căn hộ, nên hãy kiểm tra cả ngôi nhà, không chỉ các phòng.",
      },
      {
        title: "Nhà nguyên căn, biệt thự hay căn hộ",
        columns: ["Nhà nguyên căn", "Biệt thự", "Căn hộ"],
        rows: [
          { label: "Hợp với", cells: ["Gia đình, nhóm bạn ở chung, người nuôi thú cưng", "Gia đình muốn có sân vườn hoặc hồ bơi", "Một hoặc hai người, ở ngắn hơn"] },
          { label: "Phòng ngủ", cells: ["Đa số ba hoặc bốn", "Đa số ba đến năm", "Đa số từ studio đến hai"] },
          { label: "Nội thất", cells: ["Thường có; một số nhà để trống", "Thường có", "Hầu hết có sẵn"] },
          { label: "Thời hạn", cells: ["Thường một năm; hãy hỏi thuê sáu tháng", "Thường một năm; hãy hỏi thời hạn ngắn hơn", "Một số tòa nhà nhận từ ba tháng"] },
          { label: "Ai sửa chữa", cells: ["Chủ nhà; thống nhất thời gian xử lý", "Chủ nhà; hồ bơi và sân vườn cần thỏa thuận riêng", "Chủ nhà hoặc nhân viên tòa nhà"] },
          { label: "An ninh", cells: ["Cổng và khóa riêng", "Cổng riêng, hoặc khu có bảo vệ", "Nhiều tòa nhà có lễ tân hoặc cửa chung"] },
        ],
      },
      {
        title: "Nên tìm nhà ở đâu",
        items: [
          "Hải Châu: phố trung tâm, gần chợ, bệnh viện và văn phòng. Phần lớn là nhà ống, có kiệt và tiếng xe cộ.",
          "An Thượng và Mỹ An: gần biển và quán cà phê. Hãy xem các đường dân cư, cách xa quán bar.",
          "Sơn Trà (Phước Mỹ): sáng ra biển, đường yên hơn, nhà nằm ở các dãy phố phía sau đường ven biển.",
          "Hòa Xuân và Cẩm Lệ: đường mới và rộng hơn, ở phía nam trung tâm. Bạn cần xe máy hoặc ô tô để ra biển.",
          "Hòa Hải và FPT City: nhà và biệt thự mới hơn ở phía nam, đi vào trung tâm xa hơn.",
          "Thanh Khê: khu dân cư nằm giữa trung tâm và phía sân bay. Khi xem nhà, hãy để ý tiếng máy bay.",
        ],
      },
      {
        title: "Những từ hay gặp trong tin đăng",
        items: [
          "Nhà nguyên căn: thuê cả căn nhà, không phải một phòng.",
          "Biệt thự: nhà trên lô đất rộng, thường có sân vườn.",
          "Mặt tiền: nằm ngay trên đường. Tiện kinh doanh, nhưng ở thì ồn hơn.",
          "Kiệt hoặc hẻm: đường nhỏ. Thường yên hơn; hãy kiểm tra ô tô hoặc taxi có vào tới cửa không.",
          "Nội thất đầy đủ: có sẵn đồ. Nhà trống: không có đồ.",
          "Cọc: tiền đặt cọc. Thanh toán: cách trả tiền thuê, ví dụ ba tháng một lần.",
        ],
      },
      {
        title: "Các bước thuê nhà nguyên căn",
        items: [
          "Xác định căn nhà cần có gì: số phòng ngủ, phòng ở tầng trệt, chỗ đậu xe, sân vườn hoặc hồ bơi, chỗ cho thú cưng.",
          "Chọn khu theo những nơi bạn đi mỗi ngày: trường học, chỗ làm và biển.",
          "Hỏi mỗi chủ nhà hoặc môi giới cùng các câu: giá thuê, thời hạn tối thiểu, tiền cọc, bao lâu trả tiền một lần và đồ đạc nào để lại.",
          "Xem nhà ban ngày, rồi quay lại vào buổi tối để nghe tiếng ồn trên đường.",
          "Làm theo danh sách kiểm tra bên dưới và ghi lại những gì cần sửa trước khi dọn vào.",
          "So giấy tờ tùy thân của chủ nhà với giấy chứng nhận và tên trên hợp đồng.",
          "Thống nhất bằng văn bản việc sửa chữa, chăm hồ bơi, sân vườn và thời gian báo trước nếu rời đi sớm.",
          "Trả tiền cho người có tên trong hợp đồng, lấy biên nhận và chụp ảnh từng phòng trong ngày dọn vào.",
        ],
      },
      {
        title: "Cần kiểm tra gì ở cả căn nhà",
        items: [
          "Nước: mở vòi và vòi sen ở tầng trên cùng. Hỏi về bồn nước trên mái và máy bơm.",
          "Ẩm mốc: xem trần dưới mái, quanh cửa sổ và sau tủ quần áo.",
          "Mưa: hỏi chủ nhà và một người hàng xóm xem mùa mưa vừa rồi nước trên đường dâng đến đâu.",
          "Máy lạnh: đếm số máy và bật thử từng máy. Bật nhiều máy cùng lúc quyết định tiền điện của bạn.",
          "Cầu thang: kiểm tra tay vịn và độ dốc nếu nhà có trẻ nhỏ hoặc người lớn tuổi.",
          "Lối thoát: tìm lối ra thứ hai ngoài cổng chính và kiểm tra khung sắt cửa sổ có mở được không.",
          "Tiếng ồn: để ý karaoke, trường học, xưởng hoặc lô đất trống có thể sắp xây dựng.",
          "Thú cưng: ghi sự đồng ý vào hợp đồng, đừng chỉ nhắn tin.",
        ],
      },
      {
        title: "Hỏi thêm khi thuê biệt thự có hồ bơi",
        items: [
          "Ai vệ sinh hồ bơi, bao lâu một lần và ai trả tiền?",
          "Máy bơm hồ bơi có tính vào công tơ điện của bạn không?",
          "Ai chăm sân vườn và khi nào họ đến?",
          "Khu biệt thự có phí quản lý không, và giá thuê đã gồm chưa?",
          "Nếu có trẻ nhỏ, có thể rào hoặc che hồ bơi không?",
        ],
      },
      {
        title: "Tiền thuê, tiền cọc và bao lâu trả một lần",
        text: "Một số tin cho thuê nhà yêu cầu trả tiền thuê ba hoặc sáu tháng một lần, cộng tiền cọc. Hãy đề nghị trả theo tháng hoặc theo quý trước khi chốt giá, vì lúc đó dễ thỏa thuận hơn. Ghi số tiền, ngày thanh toán và điều kiện hoàn cọc vào hợp đồng. Bạn trả trước càng nhiều thì việc giấy tờ của chủ nhà khớp nhau càng quan trọng.",
        linkLabel: "Kiểm tra điều khoản hợp đồng",
      },
      ELECTRICITY,
      {
        title: "Tìm nhà và biệt thự",
        items: [
          { label: "Nhà nguyên căn cho thuê tại Đà Nẵng" },
          { label: "Biệt thự cho thuê tại Đà Nẵng" },
          { label: "Nhà có hồ bơi" },
          { label: "Nhà cho nuôi thú cưng" },
          { label: "Bạn chuyển đến cùng con nhỏ?" },
        ],
      },
      { title: "Nguồn", items: ELECTRICITY_SOURCES },
      {
        title: "Câu hỏi thường gặp",
        items: [
          {
            question: "Người nước ngoài có được thuê nhà nguyên căn ở Đà Nẵng không?",
            answer:
              "Có. Người nước ngoài thuê nhà nguyên căn và biệt thự ở Đà Nẵng giống như thuê căn hộ: hợp đồng bằng văn bản với chủ nhà hoặc môi giới của họ, hộ chiếu và khai báo tạm trú tại địa chỉ đó. Hợp đồng thuê không thay cho visa.",
          },
          {
            question: "Thuê nhà nguyên căn ở Đà Nẵng giá bao nhiêu?",
            answer:
              "Giá phụ thuộc chủ yếu vào số phòng ngủ, khu vực và loại nhà. Bảng ở đầu bài cho biết giá rao phổ biến hôm nay từ các căn trên trang của chúng tôi. Hãy cộng thêm tiền điện, nước và internet, thường chưa gồm trong tiền thuê.",
          },
          {
            question: "Có thể thuê nhà nguyên căn ở Đà Nẵng theo tháng không?",
            answer:
              "Có thể, nhưng khó hơn thuê căn hộ. Ít tin cho thuê nhà ghi thời hạn tối thiểu ngắn, nên hãy hỏi thẳng chủ nhà. Nếu chỉ ở một hoặc hai tháng, biệt thự trên trang đặt phòng hoặc căn hộ dịch vụ thường dễ thu xếp hơn.",
          },
          {
            question: "Gia đình nên thuê nhà ở khu nào của Đà Nẵng?",
            answer:
              "Hãy bắt đầu từ đường đưa con đi học rồi mới chọn khu. Hòa Xuân và Hòa Hải có đường mới và rộng hơn, Sơn Trà và Mỹ An gần biển, còn Hải Châu gần bệnh viện và văn phòng. Hãy đến vào giờ đi học để xem giao thông.",
          },
          {
            question: "Làm sao tìm biệt thự có hồ bơi thuê theo tháng?",
            answer:
              "Hãy lọc biệt thự có hồ bơi, rồi hỏi từng chủ nhà có nhận đúng số tháng bạn cần không và giá cho thời gian đó. Hỏi ai vệ sinh hồ bơi và máy bơm có tính vào công tơ điện của bạn không, vì cả hai đều làm thay đổi tổng chi phí mỗi tháng.",
          },
        ],
      },
      {
        title: "Bước tiếp theo",
        text: "Gửi cho chúng tôi số phòng ngủ, ngân sách, khu vực và thời gian bạn ở. Chúng tôi hỏi môi giới xem nhà nào còn trống rồi báo lại cho bạn, miễn phí cho người thuê. Bạn ký với chủ nhà hoặc môi giới của họ, và phần việc của chúng tôi kết thúc khi bạn ký.",
        linkLabel: "Cho chúng tôi biết nhu cầu của bạn",
      },
    ],
  },

  "short-term-or-long-term-rental": {
    title: "Thuê nhà ngắn hạn hay dài hạn ở Đà Nẵng ({year}): nên chọn thời hạn nào",
    hubLabel: "Thuê ngắn hay dài hạn",
    summary:
      "Một tháng, ba tháng, sáu tháng hay một năm: mỗi thời hạn ở Đà Nẵng ra sao, giá và điều khoản thay đổi thế nào, và cách chọn.",
    description:
      "So sánh thuê nhà ngắn hạn và dài hạn ở Đà Nẵng: thuê theo tháng, hợp đồng ba tháng, sáu tháng và một năm, giá thuê, tiền cọc, số ngày visa và rời đi sớm.",
    heroAlt: "Ánh đèn thành phố Đà Nẵng về đêm",
    blocks: [
      {
        text: "Ở Đà Nẵng không có ranh giới chính thức giữa ngắn hạn và dài hạn. Trên trang này, ngắn hạn nghĩa là thời hạn thuê tối thiểu từ ba tháng trở xuống. Đa số chủ nhà cho thuê căn hộ hoặc nhà thông thường tính theo sáu hoặc mười hai tháng. Thời hạn phù hợp tùy vào việc bạn chắc chắn đến đâu về thành phố, khu vực và visa.",
      },
      {
        title: "So sánh các thời hạn",
        columns: ["Bạn thường thuê được", "Hợp khi", "Cần lưu ý"],
        rows: [
          { label: "Một tháng", cells: ["Giá theo tháng trên trang đặt phòng, hoặc căn hộ dịch vụ", "Bạn vừa đến", "Ít chủ nhà thông thường nhận"] },
          { label: "Ba tháng", cells: ["Studio hoặc căn một phòng ngủ có nội thất", "Bạn ở trọn một e-visa", "Ba tháng theo lịch có thể dài hơn 90 ngày"] },
          { label: "Sáu tháng", cells: ["Đa số căn hộ có nội thất, một số nhà nguyên căn", "Bạn đã biết khu mình thích và muốn nhiều lựa chọn", "Giá có thể cao hơn một chút so với hợp đồng một năm"] },
          { label: "Một năm", cells: ["Nhiều lựa chọn nhất, gồm cả nhà nguyên căn và biệt thự", "Bạn làm việc hoặc có con đi học ở đây", "Rời đi sớm có thể mất tiền cọc"] },
        ],
      },
      {
        title: "Chọn thuê ngắn hạn nếu",
        items: [
          "Bạn chưa từng sống ở Đà Nẵng và muốn thử một khu trước.",
          "Bạn được phép ở tối đa 90 ngày.",
          "Bạn muốn có sẵn nội thất, Wi-Fi và dọn phòng ngay từ ngày đầu.",
          "Bạn thà trả cao hơn mỗi tháng còn hơn bị ràng buộc vào một ngày chưa chắc.",
        ],
      },
      {
        title: "Chọn thuê dài hạn nếu",
        items: [
          "Bạn ở từ sáu tháng và kế hoạch visa đủ cho thời gian đó.",
          "Bạn cần nhà nguyên căn, nhiều phòng ngủ hoặc chỗ cho thú cưng.",
          "Bạn muốn giá mỗi tháng thấp hơn và sẵn sàng thương lượng.",
          "Bạn muốn có đường internet riêng và tự chọn nội thất.",
        ],
      },
      {
        title: "Ở ngắn trước, ký dài sau",
        items: [
          "Đặt hai đến bốn tuần ở khu bạn nghĩ mình sẽ thích.",
          "Đi bộ quanh khu vào buổi sáng, giờ cao điểm và tối muộn.",
          "Bắt đầu xem nhà từ tuần thứ hai, khi bạn đã biết mình thích đường nào.",
          "Hỏi cùng lúc giá thuê ba, sáu và mười hai tháng để thấy thuê dài giúp giảm bao nhiêu.",
          "Ký thời hạn phù hợp với kế hoạch visa, kèm quyền gia hạn với giá đã thống nhất.",
        ],
      },
      {
        title: "Nên thương lượng gì cho từng thời hạn",
        items: [
          "Thuê ngắn: tổng tiền cho đúng ngày bạn ở, ghi rõ tiền điện, dọn phòng và Wi-Fi.",
          "Thuê ngắn: hoàn cọc ngay ngày bạn trả nhà, sau khi hai bên cùng kiểm tra.",
          "Thuê dài: giảm giá thuê, hoặc sửa chữa và thêm nội thất trước khi bạn dọn vào.",
          "Thuê dài: trả tiền theo tháng hoặc ba tháng một lần, thay vì trả trước sáu tháng.",
          "Thuê dài: thời gian phải báo trước và tiền cọc xử lý thế nào nếu bạn rời đi sớm.",
          "Mọi thời hạn: quyền gia hạn, ngày phải báo và giá thuê sau đó.",
        ],
      },
      {
        title: "Kết thúc hợp đồng dài hạn sớm",
        text: "Hãy thống nhất việc này trước khi ký. Đề nghị một điều khoản cho phép bạn rời đi khi báo trước một thời gian cố định, ví dụ 30 hoặc 60 ngày, và ghi rõ bạn được nhận lại bao nhiêu tiền cọc. Một số chủ nhà cũng đồng ý để bạn tìm người thuê thay. Nếu visa của bạn có thể thay đổi, hãy ghi đó là một lý do được rời đi.",
        linkLabel: "Kiểm tra điều khoản hợp đồng",
      },
      {
        title: "Visa và hợp đồng thuê là hai việc riêng",
        text: "E-visa Việt Nam cho phép ở tối đa 90 ngày. Hợp đồng một năm không giúp gia hạn visa, và chủ nhà vẫn có thể hỏi bạn được phép ở bao lâu. Dù thuê bao lâu, bạn phải được khai báo tạm trú tại địa chỉ đó, thường do chủ nhà thực hiện.",
        linkLabel: "Đọc hướng dẫn về visa",
      },
      {
        title: "Tìm nhà và hướng dẫn theo thời hạn",
        items: [
          { label: "Nhà nhận thuê từ ba tháng trở xuống" },
          { label: "Tất cả căn hộ và nhà cho thuê tại Đà Nẵng" },
          { label: "Thuê từ một đến ba tháng" },
          { label: "Thuê sáu tháng có khả thi không?" },
          { label: "Thuê nhà nguyên căn hoặc biệt thự" },
        ],
      },
      {
        title: "Nguồn",
        items: [
          { label: "Cổng e-visa Việt Nam", note: "Nơi nộp đơn chính thức" },
          { label: "Quy định về visa (trang du lịch quốc gia Việt Nam)", note: "E-visa cho mọi quốc tịch, tối đa 90 ngày" },
        ],
      },
      {
        title: "Câu hỏi thường gặp",
        items: [
          {
            question: "Thuê dài hạn ở Đà Nẵng là bao lâu?",
            answer:
              "Thường là từ sáu tháng, và nhiều chủ nhà hiểu là đủ một năm. Không có định nghĩa chính thức, nên hãy hỏi số tháng tối thiểu. Từ ba tháng trở xuống thường được xem là ngắn hạn.",
          },
          {
            question: "Thuê dài hạn ở Đà Nẵng có rẻ hơn thuê ngắn hạn không?",
            answer:
              "Thường rẻ hơn với cùng một căn, vì chủ nhà ít bị trống nhà hơn. Chênh lệch tùy chủ nhà và mùa. Hãy hỏi giá ba, sáu và mười hai tháng của cùng một căn, rồi so tổng tiền đã gồm hóa đơn.",
          },
          {
            question: "Làm sao tìm nhà thuê dài hạn ở Đà Nẵng?",
            answer:
              "Hãy chọn khu, lập danh sách ngắn, rồi hỏi từng môi giới giá thuê mười hai tháng và lịch thanh toán. Xem nhà trực tiếp, kiểm tra giấy tờ tùy thân của chủ nhà khớp với giấy chứng nhận, và thống nhất điều khoản rời đi sớm trước khi đặt cọc.",
          },
          {
            question: "Có thể thuê căn hộ ở Đà Nẵng chỉ một tháng không?",
            answer:
              "Có, dù ít chủ nhà thông thường đăng nhận một tháng. Căn hộ dịch vụ và giá theo tháng trên trang đặt phòng là cách thường dùng. Bảng ở đầu bài cho biết hôm nay có bao nhiêu căn trên trang của chúng tôi nhận thuê một tháng.",
          },
          {
            question: "Có visa 90 ngày thì ký hợp đồng một năm được không?",
            answer:
              "Một số chủ nhà đồng ý, nhưng hợp đồng không cho bạn quyền ở lại lâu hơn. Nếu ký, hãy đề nghị một điều khoản cho phép bạn báo trước và rời đi khi không gia hạn được thời gian ở.",
          },
        ],
      },
      {
        title: "Bước tiếp theo",
        text: "Cho chúng tôi biết ngày ở và bạn có thể ở lâu hơn không. Chúng tôi hỏi môi giới xem căn nào còn trống cho thời hạn đó và giá thuê là bao nhiêu, rồi báo lại cho bạn, miễn phí cho người thuê. Bạn ký với chủ nhà hoặc môi giới của họ, và phần việc của chúng tôi kết thúc khi bạn ký.",
        linkLabel: "Cho chúng tôi biết ngày ở",
      },
    ],
  },
};
