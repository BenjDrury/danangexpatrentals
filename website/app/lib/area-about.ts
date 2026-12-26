type Text = { en: string; vi: string };

/** What each area is like to live in, by area id. Keep it in line with the neighbourhoods guide. */
export const AREA_ABOUT: Record<string, Text[]> = {
  "DN-A": [
    {
      en: "An Thuong is a compact grid of streets by My Khe Beach, with cafés, Western restaurants, gyms, bars and coworking within walking distance. It’s where many remote workers start in Da Nang, because you can live here without a motorbike and meet people quickly.",
      vi: "An Thượng là khu phố nhỏ gọn gần biển Mỹ Khê, quán cà phê, nhà hàng Âu, phòng gym, quán bar và coworking đều đi bộ được. Nhiều người làm việc từ xa bắt đầu ở đây vì không cần xe máy và dễ làm quen bạn mới.",
    },
    {
      en: "Evenings are busy, and bar streets and construction can be noisy. For a quieter apartment, look at the residential streets of My An, next to An Thuong, and visit the street in the evening before you sign.",
      vi: "Buổi tối khá đông, các đường có quán bar và công trình xây dựng có thể ồn. Nếu cần yên tĩnh, hãy xem các đường dân cư ở Mỹ An, ngay cạnh An Thượng, và ghé lại vào buổi tối trước khi ký hợp đồng.",
    },
  ],
  "DN-B": [
    {
      en: "Son Tra runs along the beach north of An Thuong, around Phuoc My and up towards the peninsula. It’s more residential, with more Vietnamese neighbours, longer quiet stretches and easy beach mornings.",
      vi: "Sơn Trà nằm dọc biển phía bắc An Thượng, quanh Phước Mỹ và kéo dài về phía bán đảo. Khu này nhiều nhà dân hơn, có những đoạn đường yên tĩnh và rất tiện ra biển buổi sáng.",
    },
    {
      en: "Cafés and coworking are more spread out than in An Thuong, so most people use a motorbike or Grab. The main beach roads carry heavy traffic; the side streets are calmer.",
      vi: "Quán cà phê và coworking thưa hơn An Thượng nên đa số đi xe máy hoặc Grab. Các đường lớn ven biển đông xe, đường nhánh yên hơn.",
    },
  ],
  "DN-C": [
    {
      en: "Hai Chau is the city centre, on the west bank of the Han River. Markets, banks, hospitals, government offices and local food are close, and the riverside is good for evening walks.",
      vi: "Hải Châu là trung tâm thành phố, bên bờ tây sông Hàn. Chợ, ngân hàng, bệnh viện, cơ quan nhà nước và quán ăn địa phương đều gần, bờ sông hợp để đi dạo buổi tối.",
    },
    {
      en: "The beach is a 10–15 minute ride away. Streets are busier than on the beach side, so check traffic noise at the viewing.",
      vi: "Ra biển mất 10–15 phút đi xe. Đường phố đông hơn phía biển, nên hãy để ý tiếng xe khi xem nhà.",
    },
  ],
  "DN-D": [
    {
      en: "Thanh Khe is a dense, local part of the city between the centre and the airport. It has plenty of local food and few places aimed at foreigners.",
      vi: "Thanh Khê là khu dân cư đông đúc nằm giữa trung tâm và sân bay. Có nhiều quán ăn địa phương, ít nơi dành riêng cho người nước ngoài.",
    },
    {
      en: "Traffic and noise are the main things to check: visit the street in the evening and on a weekday morning.",
      vi: "Điều cần kiểm tra nhất là xe cộ và tiếng ồn: hãy ghé đường đó vào buổi tối và một buổi sáng trong tuần.",
    },
  ],
  "DN-E": [
    {
      en: "Hoa Hai and FPT City are planned areas in the south of Da Nang, with newer houses, more space and quieter streets. They suit families and longer stays.",
      vi: "Hòa Hải và FPT City là khu quy hoạch ở phía nam Đà Nẵng, nhà mới hơn, rộng hơn và đường yên tĩnh hơn. Hợp với gia đình và người ở lâu dài.",
    },
    {
      en: "The centre is far and there is little nightlife, so you’ll use a motorbike or Grab for most café and city trips.",
      vi: "Khu này xa trung tâm và ít hoạt động về đêm, nên bạn sẽ cần xe máy hoặc Grab để đi cà phê hay vào thành phố.",
    },
  ],
  "DN-F": [
    {
      en: "Lien Chieu is in the north-west of Da Nang, away from the centre. It’s a local area with some industrial zones and few services aimed at foreigners.",
      vi: "Liên Chiểu nằm ở phía tây bắc Đà Nẵng, xa trung tâm. Đây là khu của người địa phương, có một số khu công nghiệp và ít dịch vụ dành cho người nước ngoài.",
    },
  ],
  "DN-G": [
    {
      en: "Hoa Xuan is a newer residential area by the river, south of the centre, in Cam Le district. Streets are quiet, and many homes are houses with space for a family.",
      vi: "Hòa Xuân là khu dân cư mới ven sông, phía nam trung tâm, thuộc quận Cẩm Lệ. Đường yên tĩnh, nhiều nhà nguyên căn đủ rộng cho gia đình.",
    },
    {
      en: "You’ll need a motorbike or Grab for the beach and the centre.",
      vi: "Bạn sẽ cần xe máy hoặc Grab để ra biển và vào trung tâm.",
    },
  ],
  "DN-H": [
    {
      en: "Hoa Vang is the rural district around Da Nang: green, quiet and spread out. You need your own transport, and shops and hospitals are further away than in the city.",
      vi: "Hòa Vang là huyện ngoại thành quanh Đà Nẵng: nhiều cây xanh, yên tĩnh và thưa dân. Bạn cần có xe riêng, cửa hàng và bệnh viện xa hơn so với trong thành phố.",
    },
  ],
  "HA-A": [
    {
      en: "Hoi An is a small heritage town south of Da Nang, known for its old streets and lanterns. Life is slower than in the city, and it suits couples and remote workers staying for longer.",
      vi: "Hội An là thành phố di sản nhỏ ở phía nam Đà Nẵng, nổi tiếng với phố cổ và đèn lồng. Nhịp sống chậm hơn thành phố, hợp với các cặp đôi và người làm việc từ xa ở lâu dài.",
    },
  ],
  "HA-B": [
    {
      en: "An Bang and Cam An are the quiet beach side of Hoi An, with many houses and villas. They suit families and people who want the beach close by.",
      vi: "An Bàng và Cẩm An là phía biển yên tĩnh của Hội An, có nhiều nhà nguyên căn và biệt thự. Hợp với gia đình và người muốn ở gần biển.",
    },
  ],
};
