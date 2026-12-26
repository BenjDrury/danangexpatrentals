import { listingPriceLabel } from "types";
import { T } from "@/components/T";
import { WHATSAPP_URL } from "./lib/contact-links";
import { getAreas, searchPublicApartments } from "@/lib/data";
import { apartmentPath, areaDisplayName, areaPath } from "@/lib/area-utils";
import { languageUrls } from "@/lib/seo";
import { SearchBox } from "./components/SearchBox";
import { PopularSearches } from "./components/PopularSearches";
import {
  Section,
  SectionApartmentCards,
  SectionCta,
  SectionHero,
  SectionMovingGuide,
  SectionNeighbourhoodGuides,
  SectionTrustTeaser,
} from "./components/sections";

export const revalidate = 60;

/** Title and description come from the layout; this adds the link to the Vietnamese home page. */
export const metadata = { alternates: { canonical: "/", languages: languageUrls("/") } };

const HOME_LISTING_COUNT = 3;

const NEIGHBOURHOODS = [
  {
    id: "DN-A",
    name: "My An & An Thuong",
    tagline: <T en="Remote work friendly" vi="Phù hợp làm việc từ xa" />,
    description: (
      <T
        en="Cafés, coworking, and an easy beach rhythm — a popular first base in Da Nang."
        vi="Quán cà phê, không gian làm việc chung và nhịp sống gần biển thong thả — điểm dừng chân đầu tiên được nhiều người chọn ở Đà Nẵng."
      />
    ),
    image: "/danang-my-khe.jpg",
  },
  {
    id: "DN-B",
    name: "Son Tra",
    tagline: <T en="Beach lifestyle" vi="Cuộc sống bên biển" />,
    description: (
      <T
        en="Long stretches of sand, ocean mornings, and a calmer coastal pace."
        vi="Những bãi cát dài, buổi sáng bên biển và nhịp sống ven biển êm đềm hơn."
      />
    ),
    image: "/danang-my-khe-hotels.jpg",
  },
  {
    id: "DN-C",
    name: "Hai Chau",
    tagline: <T en="City living" vi="Cuộc sống đô thị" />,
    description: (
      <T
        en="Closer to the Han River, markets, and everyday Vietnamese city life."
        vi="Gần sông Hàn, chợ và nhịp sống thành phố hằng ngày của người Việt."
      />
    ),
    image: "/danang-dragon-bridge.jpeg",
  },
  {
    id: "DN-E",
    name: "FPT / Hoa Hai",
    tagline: <T en="Quieter stays" vi="Yên tĩnh hơn" />,
    description: (
      <T
        en="More space and a slower rhythm — nice for longer stays and families."
        vi="Rộng rãi hơn và nhịp sống chậm hơn — phù hợp ở lâu dài và gia đình."
      />
    ),
    image: "/danang-hands.jpg",
  },
];

function bedroomLabel(bedrooms: number) {
  if (bedrooms === 0) return <T en="Studio" vi="Studio" />;
  return (
    <T
      en={`${bedrooms} bedroom${bedrooms !== 1 ? "s" : ""}`}
      vi={`${bedrooms} phòng ngủ`}
    />
  );
}

export default async function Home() {
  // The first homes of the apartments page, in its order (partners first with others mixed in, then best value).
  const [{ apartments, total }, areas] = await Promise.all([searchPublicApartments({}, "recommended", 0, 9), getAreas()]);
  const areaById = new Map(areas.map((a) => [a.id, a]));

  const cards = apartments
    .filter((apt) => Boolean(apt.main_image))
    .slice(0, HOME_LISTING_COUNT)
    .map((apt) => {
      const area = areaById.get(apt.area_id);
      return {
        image: apt.main_image,
        title: apt.title,
        price: listingPriceLabel(apt),
        location: area ? areaDisplayName(area) : "Da Nang",
        type: bedroomLabel(apt.bedrooms),
        features: (apt.features ?? []).slice(0, 3).map(String),
        href: apartmentPath(apt),
        fromPartner: apt.from_partner,
        partnerPhoto: apt.partner_photo,
      };
    });

  const guides = NEIGHBOURHOODS.map((guide) => {
    const area = areaById.get(guide.id);
    return {
      ...guide,
      href: area ? areaPath(area) : `/areas/${guide.id}`,
    };
  });

  return (
    <div className="bg-foam">
      <SectionHero
        variant="home"
        title={<T en="Find your home in Da Nang" vi="Tìm nhà của bạn tại Đà Nẵng" />}
        subtitle={
          <T
            en={`Skip the Facebook group scroll. ${total.toLocaleString("en-US")} homes from local agents and owners in one place, with rent, photos and filters for area and price.`}
            vi={`Khỏi phải lướt từng nhóm Facebook. ${total.toLocaleString("vi-VN")} căn nhà từ môi giới và chủ nhà địa phương ở cùng một nơi, có giá thuê, ảnh và bộ lọc theo khu vực, mức giá.`}
          />
        }
        search={<SearchBox areas={areas.map(({ id, name, canonical_area_name }) => ({ id, name, canonical_area_name }))} />}
        secondaryCta={{ href: "/areas", label: <T en="See neighbourhoods" vi="Xem khu vực" /> }}
      />

      {cards.length > 0 ? (
        <SectionApartmentCards
          heading={<T en="Apartments worth a look" vi="Những căn hộ đáng xem" />}
          description={
            <T
              en="A few places to start with — photos, asking prices, short and longer stays."
              vi="Một vài căn để bắt đầu — có ảnh và giá chào thuê, thuê ngắn hạn hay dài hạn đều được."
            />
          }
          cards={cards}
          primaryCta={{ href: "/apartments", label: <T en="Browse all apartments" vi="Xem tất cả căn hộ" /> }}
          secondaryCta={{ href: "/contact", label: <T en="Get help finding one" vi="Nhờ chúng tôi tìm giúp" /> }}
        />
      ) : (
        <SectionApartmentCards
          heading={<T en="Apartments worth a look" vi="Những căn hộ đáng xem" />}
          description={
            <T
              en="New homes are added regularly. Tell us your budget and timing — we’ll shortlist options within 24 hours."
              vi="Căn hộ mới được thêm vào một cách cẩn thận. Cho chúng tôi biết ngân sách và thời gian — chúng tôi sẽ chọn lọc phương án trong vòng 24 giờ."
            />
          }
          cards={[]}
          primaryCta={{ href: "/apartments", label: <T en="Browse apartments" vi="Xem căn hộ" /> }}
          secondaryCta={{ href: "/contact", label: <T en="Get matched" vi="Nhận gợi ý căn hộ" /> }}
        />
      )}

      <Section bg="bg-white">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
          <T en="Popular searches" vi="Tìm kiếm phổ biến" />
        </h2>
        <div className="mt-8">
          <PopularSearches areas={areas} source="home" />
        </div>
      </Section>

      <SectionNeighbourhoodGuides
        heading={<T en="Find your neighbourhood" vi="Tìm khu vực phù hợp" />}
        description={
          <T
            en="Beach, cafés, city energy, or somewhere quieter — here’s a feel for the main areas."
            vi="Biển, quán cà phê, nhịp sống đô thị hay nơi yên tĩnh hơn — đây là cảm nhận về các khu vực chính."
          />
        }
        guides={guides}
      />

      <SectionTrustTeaser
        heading={<T en="What you can expect from us" vi="Bạn có thể trông đợi gì ở chúng tôi" />}
        description={
          <T
            en="We shortlist real apartments and help you understand the area — so choosing a place feels clearer."
            vi="Chúng tôi chọn lọc những căn hộ thật và giúp bạn hiểu rõ khu vực — để việc chọn nơi ở rõ ràng hơn."
          />
        }
        linkLabel={<T en="How we work" vi="Cách chúng tôi làm việc" />}
      />

      <SectionMovingGuide />

      <SectionCta
        bg="bg-foam"
        title={<T en="Tell us what you’re looking for" vi="Cho chúng tôi biết bạn cần gì" />}
        subtitle={
          <T
            en="Share your budget and timing — we’ll send a few solid options within 24 hours."
            vi="Chia sẻ ngân sách và thời gian của bạn — chúng tôi sẽ gửi vài lựa chọn phù hợp trong vòng 24 giờ."
          />
        }
        primaryCta={{ href: "/contact", label: <T en="Get matched" vi="Nhận gợi ý căn hộ" /> }}
        secondaryCta={{ href: "/how-it-works", label: <T en="How it works" vi="Cách hoạt động" /> }}
        whatsapp={WHATSAPP_URL ? { href: WHATSAPP_URL } : undefined}
        partnersHref="/partners"
      />
    </div>
  );
}
