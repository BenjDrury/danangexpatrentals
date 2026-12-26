import type { Area } from "types";

/** Vietnamese for the area texts, which the database holds in English only. Anything missing falls back to English. */
type AreaVi = { name: string } & Partial<
  Record<"aliases" | "vibe" | "who" | "pros" | "cons" | "safety_notes" | "noise_air_quality_notes", string>
>;

const AREA_VI: Record<string, AreaVi> = {
  "DN-A": {
    name: "An Thượng & Mỹ An",
    aliases: "An Thượng · Phường Mỹ An · Khu biển của người nước ngoài",
    vibe: "Khu biển đông người nước ngoài",
    who: "người làm việc từ xa, dân du mục số, người nước ngoài sống lâu dài",
    pros: "Nhiều dịch vụ cho người nước ngoài, đi bộ được ra biển, quán cà phê và nhà hàng.",
    cons: "Giá đang tăng, ồn do xây dựng, đông khách du lịch.",
    safety_notes: "Khu biển và du lịch: dễ gặp trộm vặt hơn, tội phạm bạo lực nhìn chung thấp.",
    noise_air_quality_notes: "Ban đêm ồn ở các tuyến đường có quán bar; có gió biển; bụi mịn PM2.5 có lúc ở mức trung bình.",
  },
  "DN-B": {
    name: "Phước Mỹ & Sơn Trà",
    aliases: "Khu Mỹ Khê · Biển Phạm Văn Đồng",
    vibe: "Vừa có biển, vừa có phố và đời sống địa phương",
    who: "người nước ngoài, gia đình",
    pros: "Cân bằng giữa giá thuê, gần biển và đời sống địa phương.",
    cons: "Ít nét riêng hơn, đường đông xe.",
    safety_notes: "Khu biển và du lịch: đôi khi có trộm vặt.",
    noise_air_quality_notes: "Ồn xe trên các trục đường ven biển; bụi mịn PM2.5 thường ở mức trung bình.",
  },
  "DN-C": {
    name: "Trung tâm Hải Châu",
    aliases: "Trung tâm thành phố · Trung tâm sông Hàn",
    vibe: "Nhịp sống đô thị Việt Nam",
    who: "người đi làm, người thích lối sống địa phương",
    pros: "Ở trung tâm, gần cơ quan hành chính, ngân hàng và bệnh viện.",
    cons: "Không sát biển, ồn xe, ít không khí quốc tế.",
    safety_notes: "Khu trung tâm: cẩn thận trộm vặt ở chợ và khu vui chơi về đêm.",
    noise_air_quality_notes: "Tiếng xe và bụi rõ hơn khu biển; bụi mịn PM2.5 thường ở mức trung bình.",
  },
  "DN-D": {
    name: "Thanh Khê",
    aliases: "Khu sân bay · Trung tâm của người địa phương",
    vibe: "Khu đô thị địa phương đông đúc",
    who: "người nước ngoài cần tiết kiệm, người làm việc trong thành phố",
    pros: "Giá rẻ, gần trung tâm và sân bay, nhiều món ăn địa phương.",
    cons: "Ồn, đông xe, ít cảnh quan.",
    safety_notes: "Khu dân cư và đầu mối giao thông: nên chú ý an toàn giao thông và tiếng ồn.",
    noise_air_quality_notes: "Có tiếng máy bay và xe cộ; không khí có thể kém hơn gần đường lớn.",
  },
  "DN-E": {
    name: "FPT City & Hòa Hải",
    aliases: "FPT City · Khu đại học",
    vibe: "Khu đô thị mới, thoáng",
    who: "gia đình, người làm việc từ xa ở dài hạn",
    pros: "Yên tĩnh, quy hoạch bài bản, nhà mới, giá hợp lý.",
    cons: "Xa trung tâm, ít chỗ chơi về đêm.",
    safety_notes: "Khu đô thị mới yên tĩnh; cẩn thận như bình thường.",
    noise_air_quality_notes: "Ít ồn về đêm; có thể có tiếng ồn xây dựng.",
  },
  "DN-F": {
    name: "Liên Chiểu",
    aliases: "Biển phía bắc · Khu công nghiệp ven biển",
    vibe: "Khu địa phương đang phát triển",
    who: "người thuê dài hạn cần tiết kiệm",
    pros: "Giá nhà gần biển thấp, còn nhiều dư địa phát triển.",
    cons: "Có khu công nghiệp, ít dịch vụ cho người nước ngoài, xa trung tâm.",
    safety_notes: "Ít trộm vặt nhắm vào khách du lịch; vài khu công nghiệp và giao thông không tiện đi bộ buổi tối.",
    noise_air_quality_notes: "Có thể có bụi gần các tuyến khu công nghiệp.",
  },
  "DN-G": {
    name: "Hòa Xuân",
    vibe: "Khu dân cư mới, gần sông",
    who: "gia đình, người thuê dài hạn",
    safety_notes: "Khu dân cư yên tĩnh, ít trộm vặt nhắm vào khách du lịch.",
    noise_air_quality_notes: "Ít ồn về đêm; có bụi xây dựng; bụi mịn PM2.5 thường ở mức trung bình.",
  },
  "DN-H": {
    name: "Hòa Vang",
    vibe: "Vùng quê xanh và yên tĩnh",
    who: "người thích không gian rộng và yên tĩnh",
    safety_notes: "Nhìn chung yên tĩnh; dịch vụ khẩn cấp có thể đến chậm hơn.",
    noise_air_quality_notes: "Yên tĩnh và nhiều cây xanh hơn; không khí thường tốt hơn nhưng có thay đổi.",
  },
  "HA-A": {
    name: "Phố cổ & trung tâm Hội An",
    aliases: "Hội An · Phố cổ · Trung tâm Hội An",
    vibe: "Phố cổ di sản với đèn lồng",
    who: "cặp đôi ở dài hạn, người làm việc từ xa, người thích sống chậm",
  },
  "HA-B": {
    name: "An Bàng & Cẩm An, Hội An",
    aliases: "An Bàng · Cẩm An · Biển Hội An",
    vibe: "Dải biệt thự gần biển yên tĩnh",
    who: "người thích biển, gia đình, người tìm biệt thự",
  },
};

export function areaVi(area: Pick<Area, "id">): Partial<AreaVi> {
  return AREA_VI[area.id] ?? {};
}
