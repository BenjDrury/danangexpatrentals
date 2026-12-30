import type { GuideVi } from "../living-guide.vi";
import { ELECTRICITY, ELECTRICITY_SOURCES } from "./f";

export const GUIDE_VI_E: GuideVi = {
  "utility-bills": {
    title: "Hóa đơn điện nước ở Đà Nẵng năm {year}: bạn sẽ trả những khoản nào và cách giữ chi phí hợp lý",
    hubLabel: "Hóa đơn điện nước",
    summary:
      "Hóa đơn hằng tháng thường trông thế nào, vì sao tiền điện dao động nhiều và nên hỏi gì trước khi ký.",
    description:
      "Hóa đơn điện nước ở Đà Nẵng cho người thuê nhà: điện, nước và internet được tính thế nào, vì sao điều hòa đẩy chi phí lên và nên hỏi chủ nhà những gì.",
    heroAlt: "Những chiếc thuyền thúng tròn đánh cá trên bờ biển Đà Nẵng",
    blocks: [
      {
        text: "Điện nước thường nhỏ so với tiền thuê nhà, nhưng vẫn có thể khiến bạn bất ngờ. Riêng tiền điện phụ thuộc vào mức dùng điều hòa và cách chủ nhà tính tiền cho bạn. Hãy hỏi trước khi ký, và so sánh với chi phí hằng tháng trong cẩm nang chi phí sinh hoạt của chúng tôi.",
      },
      {
        title: "Bạn thường phải trả những khoản nào",
        items: [
          "Điện — thường là khoản biến động lớn nhất vì điều hòa.",
          "Nước — thường nhỏ.",
          "Internet — gói hằng tháng, đôi khi đã bao gồm trong tiền thuê.",
          "Phí dịch vụ hoặc quản lý tòa nhà, nếu có.",
          "Dọn dẹp, gas hoặc giữ xe, tùy tòa nhà.",
        ],
      },
      {
        title: "Cách tính tiền rất quan trọng",
        text: "Một số chủ nhà chuyển nguyên giá của nhà cung cấp; người khác tính giá cố định hoặc cao hơn cho mỗi đơn vị. Hãy hỏi trường hợp nào áp dụng, căn hộ của bạn có công tơ riêng không và công tơ được ghi thế nào. Cùng một mức dùng nhưng giá cao hơn sẽ cộng dồn rất nhanh.",
      },
      { title: ELECTRICITY.title, text: ELECTRICITY.text },
      {
        title: "Câu hỏi nên hỏi",
        items: [
          "Điện được tính thế nào, và giá mỗi đơn vị là bao nhiêu?",
          "Tôi có thể xem hai ba hóa đơn tháng gần nhất không?",
          "Internet có được bao gồm không, và tốc độ bao nhiêu?",
          "Có phí tòa nhà hoặc phí dịch vụ ngoài tiền thuê không?",
          "Ai trả nếu công tơ hoặc thiết bị bị lỗi?",
        ],
      },
      {
        title: "Cách giữ hóa đơn ở mức hợp lý",
        items: [
          "Chỉ bật điều hòa ở phòng bạn đang ở, không bật cả căn.",
          "Kiểm tra công tơ vào ngày dọn vào và chụp ảnh lại.",
          "Hỏi về internet cáp quang nếu bạn làm việc ở nhà.",
        ],
      },
      {
        title: "Ghi vào hợp đồng",
        text: "Hãy ghi phương thức tính tiền vào hợp đồng để không có bất ngờ.",
        linkLabel: "Xem danh sách kiểm tra hợp đồng",
      },
      {
        title: "Làm việc tại nhà",
        text: "Nếu bạn làm việc từ xa, độ ổn định của internet quan trọng hơn giá hằng tháng.",
        linkLabel: "Đọc hướng dẫn làm việc từ xa",
      },
      { title: "Nguồn", items: ELECTRICITY_SOURCES },
      {
        title: "Câu hỏi thường gặp",
        items: [
          {
            question: "Vì sao hóa đơn điện của tôi cao như vậy?",
            answer:
              "Thường là do điều hòa, và đôi khi do giá bị cộng thêm. Hãy kiểm tra chỉ số công tơ và giá mỗi đơn vị so với hợp đồng của bạn.",
          },
          {
            question: "Internet có thường được bao gồm trong tiền thuê không?",
            answer:
              "Đôi khi, nhưng không phải lúc nào cũng vậy. Hãy hỏi, và đo thử tốc độ trong lúc xem nhà.",
          },
        ],
      },
    ],
  },

  "new-ward-names": {
    title: "Tên phường mới ở Đà Nẵng từ tháng 7/2025: phường cũ nào thuộc phường nào",
    hubLabel: "Tên phường mới",
    summary:
      "Đối chiếu phường cũ và phường mới, và ý nghĩa của thay đổi này với tên khu vực bạn thấy trên tin đăng.",
    description:
      "Tên phường cũ và mới của Đà Nẵng từ ngày 1/7/2025: An Thượng và Mỹ An thuộc phường Ngũ Hành Sơn, Phước Mỹ thuộc phường An Hải. Bảng đầy đủ cho người thuê nhà và những điều cần kiểm tra trong hợp đồng.",
    heroAlt: "Trụ sở Ủy ban nhân dân thành phố Đà Nẵng",
    blocks: [
      {
        text: "Giữa năm 2025, Đà Nẵng sáp nhập với Quảng Nam lân cận, và chính quyền địa phương chuyển sang mô hình hai cấp gồm thành phố trực thuộc trung ương và các xã, phường. Cấp quận, huyện bị bỏ khỏi cơ cấu chính thức, và nhiều tên phường cùng ranh giới đã thay đổi. Với người thuê nhà, kết quả là địa chỉ chính thức và những cái tên mọi người dùng hằng ngày có thể khác nhau. Bảng dưới đây theo đúng nghị quyết chính thức.",
      },
      {
        title: "Điều gì đã thay đổi",
        text: "Đà Nẵng mới có diện tích lớn hơn nhiều, với hệ thống phường và xã được sắp xếp lại. Địa chỉ trên giấy tờ chính thức nay dùng tên phường mới, trong khi nhiều người dân, tin đăng và bản đồ vẫn dùng tên quận và khu phố cũ.",
      },
      {
        title: "Phường cũ và phường mới ở Đà Nẵng và Hội An",
        columns: ["Gồm các phường cũ", "Tên quen gọi"],
        rows: [
          { label: "Ngũ Hành Sơn", cells: ["Mỹ An, Khuê Mỹ, Hòa Hải, Hòa Quý", "An Thượng, Mỹ An, Hòa Hải, FPT City"] },
          { label: "An Hải", cells: ["Phước Mỹ, An Hải Bắc, An Hải Nam", "Sơn Trà: phía biển gần An Thượng và các cây cầu"] },
          { label: "Sơn Trà", cells: ["Thọ Quang, Nại Hiên Đông, Mân Thái", "Sơn Trà: phía bắc, lên tới bán đảo"] },
          { label: "Hải Châu", cells: ["Thanh Bình, Thuận Phước, Thạch Thang, Phước Ninh, Hải Châu", "Trung tâm thành phố"] },
          { label: "Hòa Cường", cells: ["Bình Thuận, Hòa Thuận Tây, Hòa Cường Bắc, Hòa Cường Nam", "Phía nam trung tâm, vẫn quen gọi là Hải Châu"] },
          { label: "Thanh Khê", cells: ["Xuân Hà, Chính Gián, Thạc Gián, Thanh Khê Tây, Thanh Khê Đông", "Thanh Khê"] },
          { label: "An Khê", cells: ["Hòa An, Hòa Phát, An Khê", "Phía tây sân bay"] },
          { label: "Hòa Xuân", cells: ["Hòa Xuân, xã Hòa Châu và xã Hòa Phước", "Hòa Xuân"] },
          { label: "Cẩm Lệ", cells: ["Hòa Thọ Tây, Hòa Thọ Đông, Khuê Trung", "Cẩm Lệ"] },
          { label: "Hòa Khánh", cells: ["Hòa Khánh Nam, Hòa Minh và xã Hòa Sơn", "Liên Chiểu"] },
          { label: "Liên Chiểu", cells: ["Hòa Khánh Bắc và một phần xã Hòa Liên", "Liên Chiểu"] },
          { label: "Hải Vân", cells: ["Hòa Hiệp Bắc, Hòa Hiệp Nam, xã Hòa Bắc và một phần xã Hòa Liên", "Liên Chiểu, về phía đèo Hải Vân"] },
          { label: "Hội An", cells: ["Minh An, Cẩm Phô, Sơn Phong, Cẩm Nam và xã Cẩm Kim", "Phố cổ Hội An"] },
          { label: "Hội An Đông", cells: ["Cẩm Châu, Cửa Đại và xã Cẩm Thanh", "Hội An, Cửa Đại"] },
          { label: "Hội An Tây", cells: ["Thanh Hà, Tân An, Cẩm An và xã Cẩm Hà", "Hội An, An Bàng"] },
        ],
      },
      {
        title: "Tên khu vực vẫn được dùng thế nào trong đời sống",
        text: "Trong giao tiếp, mọi người vẫn nói An Thượng, Mỹ An, Sơn Trà, Ngũ Hành Sơn và Hải Châu. Đây là những tên chúng tôi dùng để mô tả cảm nhận của từng khu vực, bất kể phường chính thức trên giấy tờ là gì.",
        linkLabel: "So sánh các khu ở Đà Nẵng",
      },
      {
        title: "Cần kiểm tra gì trong hợp đồng và đăng ký",
        items: [
          "Dùng địa chỉ đầy đủ hiện hành, bao gồm cả phường.",
          "Đảm bảo địa chỉ trong hợp đồng khớp với địa chỉ dùng để đăng ký tạm trú của bạn.",
          "Hỏi chủ nhà tên phường nào đang ghi trong giấy tờ của bất động sản.",
          "Lưu ý rằng bản đồ và ứng dụng cũ có thể hiển thị tên trước đây.",
        ],
      },
      {
        title: "Vì sao điều này quan trọng",
        text: "Địa chỉ không khớp có thể làm chậm các thủ tục như đăng ký tạm trú hoặc gia hạn visa, nên đáng để kiểm tra sớm.",
        linkLabel: "Đọc hướng dẫn về đăng ký tạm trú",
      },
      {
        title: "Nguồn",
        items: [
          {
            label: "Nghị quyết 1659/NQ-UBTVQH15 ngày 16/6/2025 (Xây dựng chính sách, Chính phủ)",
            note: "Toàn bộ 23 phường, 70 xã và một đặc khu của Đà Nẵng mới, áp dụng từ ngày 1/7/2025",
          },
        ],
      },
      {
        title: "Câu hỏi thường gặp",
        items: [
          {
            question: "Tôi có cần dùng tên phường mới trong hợp đồng không?",
            answer:
              "Hãy dùng địa chỉ đầy đủ hiện hành và giữ nhất quán giữa hợp đồng và đăng ký của bạn. Hãy xác nhận cách ghi chính xác với chủ nhà và chính quyền địa phương.",
          },
          {
            question: "Tên quận cũ còn được dùng không?",
            answer:
              "Không chính thức thì có, trong giao tiếp và nhiều tin đăng. Giấy tờ chính thức dùng tên phường hiện hành.",
          },
        ],
      },
    ],
  },
};
