import { listingPriceLabel } from "types";
import { T } from "@/components/T";
import { WHATSAPP_URL } from "./lib/contact-links";
import { getAreas, getLastListingUpdate, searchPublicApartments } from "@/lib/data";
import { apartmentPath, areaDisplayName, areaPath } from "@/lib/area-utils";
import { absoluteUrl, getSiteUrl, languageUrls } from "@/lib/seo";
import { EnglishOnly } from "@/components/EnglishOnly";
import { ListingsUpdated } from "./components/ListingsUpdated";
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
  const [{ apartments, total }, areas, updated] = await Promise.all([
    searchPublicApartments({}, "recommended", 0, 9),
    getAreas(),
    getLastListingUpdate(),
  ]);
  const webPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url: absoluteUrl("/"),
    isPartOf: { "@id": `${getSiteUrl()}/#website` },
    ...(updated ? { dateModified: updated } : {}),
  };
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
      <EnglishOnly>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPage) }} />
      </EnglishOnly>
      <SectionHero
        variant="home"
        title={<T en="Rent a home in Da Nang as a foreigner" vi="Nhà cho thuê ở Đà Nẵng cho người nước ngoài" />}
        subtitle={
          <T
            en={`${total.toLocaleString("en-US")} homes for rent in Da Nang and Hoi An, from local agents and owners. Ask about any of them for free. We check with the agent and put you in touch.`}
            vi={`${total.toLocaleString("vi-VN")} căn nhà cho thuê ở Đà Nẵng và Hội An, từ môi giới và chủ nhà địa phương. Bạn hỏi về căn nào cũng miễn phí. Chúng tôi hỏi lại môi giới và kết nối hai bên.`}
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
              en="New homes are added regularly. Tell us your budget and dates, and we ask the agents for you."
              vi="Căn hộ mới được thêm thường xuyên. Cho chúng tôi biết ngân sách và thời gian, chúng tôi hỏi môi giới giúp bạn."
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
        <ListingsUpdated date={updated} className="mt-6" />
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
            en="We find out if a home is still free and connect you with the agent. You decide after you have seen it."
            vi="Chúng tôi hỏi xem nhà còn trống không và kết nối bạn với môi giới. Bạn quyết định sau khi đã xem nhà."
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
            en="Tell us your budget, area and dates. We email you homes to start with, then ask the agents about the ones you like."
            vi="Cho chúng tôi biết ngân sách, khu vực và thời gian. Chúng tôi gửi email vài căn để bạn xem trước, rồi hỏi môi giới về những căn bạn thích."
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
