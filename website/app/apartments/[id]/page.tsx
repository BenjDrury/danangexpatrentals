import type { Metadata } from "next";
import Link from "@/components/Link";
import { permanentRedirect, notFound } from "next/navigation";
import {
  agencyFeeLabel,
  formatMonthsOfRent,
  listingPriceLabel,
  propertyTypeLabel,
  utilitiesIncludedLabel,
} from "types";
import { TrackListingView } from "@/app/components/TrackListingView";
import { ApartmentGallery } from "@/app/components/area/ApartmentGallery";
import { ApartmentInquiryButton } from "@/app/components/area/ApartmentInquiryButton";
import { MoreHomes } from "@/app/components/area/MoreHomes";
import { ListingGuides } from "@/app/components/area/ListingGuides";
import { CONTENT_CONTAINER, SECTION_PADDING } from "../../lib/constants";
import { beachWalkMinutes } from "@/lib/beach";
import { AskingSteps } from "./AskingSteps";
import { OtherOffers } from "./OtherOffers";
import { getOtherOffers, getApartmentById, getAreaById, getListingSource, getPublicRealtor } from "@/lib/data";
import {
  apartmentPath,
  areaDisplayName,
  areaPath,
} from "@/lib/area-utils";
import { listingSeoTitle } from "@/lib/apartment-search-params";
import { T } from "@/components/T";
import {
  agencyFeeLabelVi,
  formatDateVi,
  monthsOfRentVi,
  propertyTypeLabelVi,
  utilitiesIncludedLabelVi,
} from "@/lib/listing-labels-vi";
import { absoluteUrl, breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const apartment = await getApartmentById(id);
  // Throwing here (before any HTML streams) makes removed listings answer with a real 404 status.
  if (!apartment) notFound();
  const area = await getAreaById(apartment.area_id);
  const areaName = area ? areaDisplayName(area) : "Da Nang";
  const priceLabel = listingPriceLabel(apartment);
  const bedLabel =
    apartment.bedrooms === 0
      ? "Studio"
      : `${apartment.bedrooms} bed${apartment.bedrooms !== 1 ? "s" : ""}`;
  const description =
    apartment.description?.trim() ||
    `${apartment.title} in ${areaName}. ${priceLabel}. ${bedLabel}. For rent to expats in Da Nang.`;
  const path = apartmentPath(apartment);
  const image =
    apartment.main_image?.trim() ||
    apartment.images?.find((url) => Boolean(url?.trim())) ||
    null;

  const title = listingSeoTitle(apartment);
  const metadata = buildPageMetadata({
    title,
    description,
    path,
    image,
    imageAlt: `${apartment.title} in ${areaName}`,
    markdownPath: `${path}.md`,
  });
  // Without the site name: these titles are long, and search results show the name above them anyway.
  return { ...metadata, title: { absolute: title } };
}

export default async function ApartmentPage({ params }: Props) {
  const { id } = await params;
  const apartment = await getApartmentById(id);
  if (!apartment) notFound();

  const canonicalKey = apartment.public_slug?.trim() || apartmentPath(apartment).replace(/^\/apartments\//, "");
  if (id !== canonicalKey) {
    permanentRedirect(apartmentPath(apartment));
  }

  const area = await getAreaById(apartment.area_id);
  const beachWalk = beachWalkMinutes(apartment);
  const [realtor, sourceUrl, otherOffers] = await Promise.all([
    getPublicRealtor(apartment.estate_company_id),
    getListingSource(apartment.id),
    getOtherOffers(apartment),
  ]);
  const allImages = [apartment.main_image, ...apartment.images].filter(Boolean);
  const areaName = area ? areaDisplayName(area) : "Da Nang";
  const areaHref = area ? areaPath(area) : "/apartments";
  const priceLabel = listingPriceLabel(apartment);
  const listingPath = apartmentPath(apartment);
  const listingJsonLd = {
    "@context": "https://schema.org",
    "@type": "Apartment",
    name: apartment.title,
    description:
      apartment.description?.trim() ||
      `${apartment.title} in ${areaName}. ${priceLabel}.`,
    image: allImages.map((url) => absoluteUrl(url)),
    url: absoluteUrl(listingPath),
    ...(apartment.created_at ? { datePublished: apartment.created_at } : {}),
    ...((apartment.last_validity_check ?? apartment.updated_at)
      ? { dateModified: apartment.last_validity_check ?? apartment.updated_at }
      : {}),
    numberOfRooms: apartment.bedrooms,
    ...(apartment.size_sqm != null
      ? {
          floorSize: {
            "@type": "QuantitativeValue",
            value: apartment.size_sqm,
            unitCode: "MTK",
          },
        }
      : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: areaName,
      addressRegion: "Da Nang",
      addressCountry: "VN",
    },
    offers: {
      "@type": "Offer",
      price: apartment.price_amount ?? apartment.price_usd ?? apartment.price,
      priceCurrency:
        apartment.price_currency ??
        (apartment.price_usd != null ? "USD" : "VND"),
      availability: "https://schema.org/InStock",
      url: absoluteUrl(listingPath),
    },
  };
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Apartments", path: "/apartments" },
    ...(area
      ? [{ name: areaName, path: areaHref }]
      : []),
    { name: apartment.title, path: listingPath },
  ]);

  return (
    <div className="min-h-screen bg-foam pb-20 lg:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listingJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }}
      />
      <TrackListingView apartmentId={apartment.id} areaId={apartment.area_id} />
      <section className={`w-full ${SECTION_PADDING} bg-white pt-28 sm:pt-36`}>
        <div className={CONTENT_CONTAINER}>
        <Link
          href={area ? areaHref : "/apartments"}
          className="text-sm font-medium text-ocean hover:text-ocean"
        >
          ←{" "}
          {area ? (
            <T en={`Back to ${areaName}`} vi={`Quay lại ${areaName}`} />
          ) : (
            <T en="All apartments" vi="Tất cả căn hộ" />
          )}
        </Link>

        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:gap-12">
          <ApartmentGallery
            title={apartment.title}
            images={allImages}
            apartmentId={apartment.id}
            areaId={apartment.area_id}
            action={
              <ApartmentInquiryButton
                apartmentId={apartment.id}
                apartmentTitle={apartment.title}
                priceLabel={priceLabel}
                areaId={area?.id}
                areaName={area ? areaName : undefined}
                source="photo_viewer"
                className="w-full max-w-sm rounded-xl bg-ocean px-6 py-3.5 text-base font-semibold text-white shadow-lg transition hover:bg-ocean-deep"
              />
            }
          />

          {/* Details */}
          <div className="w-full lg:max-w-md lg:shrink-0">
            <h1 className="text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
              {apartment.title}
            </h1>
            {/* Once the realtor has signed in and claimed their account, the scraped-from-Facebook note goes away. */}
            {sourceUrl && !realtor?.verified && (
              <p className="mt-2 text-sm leading-snug text-charcoal/60">
                <T
                  en={`Sourced from ${realtor ? `${realtor.name}’s` : "the realtor’s"} public Facebook post.`}
                  vi={`Nguồn: bài đăng công khai trên Facebook của ${realtor ? realtor.name : "môi giới"}.`}
                />{" "}
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="font-medium text-charcoal/70 underline decoration-charcoal/30 underline-offset-2 hover:text-ocean"
                >
                  <T en="View original" vi="Xem bài gốc" />
                </a>
                {" · "}
                <Link
                  href="/contact"
                  className="underline decoration-charcoal/30 underline-offset-2 hover:text-charcoal/80"
                >
                  <T en="Report or remove" vi="Báo cáo hoặc gỡ tin" />
                </Link>
              </p>
            )}
            {area && (
              <Link
                href={areaHref}
                className="mt-2 inline-block text-ocean hover:text-ocean font-medium"
              >
                {areaName}
              </Link>
            )}
            {beachWalk ? (
              <p className="mt-1 text-sm text-muted">
                <T
                  en={`About ${beachWalk} min walk to the beach, measured from the ${apartment.location_precision}`}
                  vi={`Đi bộ ra biển khoảng ${beachWalk} phút, tính từ ${apartment.location_precision === "building" ? "tòa nhà" : "con đường"}`}
                />
              </p>
            ) : null}
            <p className="mt-4 text-2xl font-semibold text-ocean">
              {listingPriceLabel(apartment)}
            </p>
            {(apartment.last_validity_check ?? apartment.updated_at) && (
              <p className="mt-1 text-xs text-charcoal/50">
                <T en="Last confirmed" vi="Xác nhận lần cuối" />{" "}
                <time dateTime={apartment.last_validity_check ?? apartment.updated_at}>
                  <T
                    en={new Date((apartment.last_validity_check ?? apartment.updated_at) as string).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                    vi={formatDateVi((apartment.last_validity_check ?? apartment.updated_at) as string)}
                  />
                </time>
              </p>
            )}

            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 text-sm">
              {(
                [
                  [
                    "Type", "Loại hình",
                    apartment.property_type ? propertyTypeLabel(apartment.property_type) : null,
                    apartment.property_type ? propertyTypeLabelVi(apartment.property_type) : null,
                  ],
                  ["Bedrooms", "Phòng ngủ", String(apartment.bedrooms), String(apartment.bedrooms)],
                  [
                    "Bathrooms", "Phòng tắm",
                    apartment.bathrooms != null ? String(apartment.bathrooms) : null,
                    apartment.bathrooms != null ? String(apartment.bathrooms) : null,
                  ],
                  [
                    "Size", "Diện tích",
                    apartment.size_sqm != null ? `${apartment.size_sqm} m²` : null,
                    apartment.size_sqm != null ? `${apartment.size_sqm} m²` : null,
                  ],
                  [
                    "Available from", "Có thể vào ở từ",
                    apartment.available_from
                      ? new Date(apartment.available_from).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : null,
                    apartment.available_from ? formatDateVi(apartment.available_from) : null,
                  ],
                  [
                    "Min. lease", "Thuê tối thiểu",
                    apartment.min_lease_months != null ? formatMonthsOfRent(apartment.min_lease_months) : null,
                    apartment.min_lease_months != null ? monthsOfRentVi(apartment.min_lease_months) : null,
                  ],
                  [
                    "Deposit", "Tiền cọc",
                    apartment.deposit_months != null
                      ? `${formatMonthsOfRent(apartment.deposit_months)} of rent`
                      : "Ask the agent",
                    apartment.deposit_months != null
                      ? `${monthsOfRentVi(apartment.deposit_months)} tiền thuê`
                      : "Hỏi môi giới",
                  ],
                  [
                    "Agency fee", "Phí môi giới",
                    apartment.agency_fee_months != null
                      ? apartment.agency_fee_months === 0
                        ? agencyFeeLabel(0)
                        : `${agencyFeeLabel(apartment.agency_fee_months)} of rent`
                      : "Ask the agent",
                    apartment.agency_fee_months != null
                      ? apartment.agency_fee_months === 0
                        ? agencyFeeLabelVi(0)
                        : `${agencyFeeLabelVi(apartment.agency_fee_months)} tiền thuê`
                      : "Hỏi môi giới",
                  ],
                  [
                    "Utilities", "Điện nước, tiện ích",
                    apartment.utilities_included ? utilitiesIncludedLabel(apartment.utilities_included) : null,
                    apartment.utilities_included ? utilitiesIncludedLabelVi(apartment.utilities_included) : null,
                  ],
                ] as [string, string, string | null, string | null][]
              )
                .filter(([, , v]) => v)
                .map(([label, labelVi, value, valueVi]) => (
                  <div key={label}>
                    <dt className="text-xs font-medium text-muted"><T en={label} vi={labelVi} /></dt>
                    <dd className="mt-0.5 font-medium text-charcoal"><T en={value} vi={valueVi} /></dd>
                  </div>
                ))}
            </dl>

            {apartment.features.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold text-charcoal"><T en="Features" vi="Tiện nghi" /></h2>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {apartment.features.map((f) => (
                    <li
                      key={f}
                      className="rounded-lg bg-sand px-3 py-1 text-sm text-charcoal/80"
                    >
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {apartment.description && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold text-charcoal"><T en="About this home" vi="Giới thiệu căn nhà" /></h2>
                <p className="mt-2 leading-relaxed text-charcoal/80 whitespace-pre-wrap">
                  {apartment.description}
                </p>
              </div>
            )}

            {realtor && (
              <div className="mt-6 flex items-center gap-3 rounded-quieter border border-charcoal/10 bg-white p-4">
                <span
                  title={!realtor.verified && realtor.has_logo ? "Profile photo is shown once the realtor joins / Ảnh đại diện sẽ hiển thị khi môi giới tham gia" : undefined}
                  className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ocean/10 text-lg font-semibold text-ocean"
                >
                  {realtor.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={realtor.photo_url} alt={realtor.name} className="h-full w-full rounded-full object-cover" />
                  ) : (
                    realtor.name.trim().charAt(0).toUpperCase()
                  )}
                  {!realtor.verified && realtor.has_logo && (
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-charcoal/60 shadow ring-1 ring-charcoal/10" aria-label="Photo locked / Ảnh bị khóa">
                      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                    </span>
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wide text-charcoal/50"><T en="Listed by" vi="Đăng bởi" /></p>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="min-w-0 truncate font-semibold text-charcoal">{realtor.name}</p>
                    {realtor.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ocean/10 px-2 py-0.5 text-xs font-semibold text-ocean">
                        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <T en="Partner account" vi="Tài khoản đối tác" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-charcoal/60">
                    <T
                      en={`${realtor.listing_count} ${realtor.listing_count === 1 ? "listing" : "listings"} on Da Nang Expat Rentals`}
                      vi={`${realtor.listing_count} tin đăng trên Da Nang Expat Rentals`}
                    />
                  </p>
                </div>
              </div>
            )}

            <OtherOffers offers={otherOffers} />

            <ApartmentInquiryButton
              apartmentId={apartment.id}
              apartmentTitle={apartment.title}
              priceLabel={priceLabel}
              areaId={area?.id}
              areaName={area ? areaName : undefined}
              className="mt-8 hidden w-full justify-center rounded-quieter bg-ocean px-6 py-4 text-base font-semibold text-white transition hover:bg-ocean-deep lg:inline-flex"
            />
            <p className="mt-3 text-sm text-muted lg:text-center">
              <T en="Free for renters. Leave your email or WhatsApp number." vi="Miễn phí cho người thuê. Chỉ cần để lại email hoặc số WhatsApp." />
            </p>
            <AskingSteps partner={Boolean(realtor?.verified)} />
          </div>
        </div>
        </div>
      </section>

      <MoreHomes apartment={apartment} area={area} />

      <ListingGuides
        apartmentId={apartment.id}
        areaId={area?.id}
        areaName={area ? areaName : undefined}
        areaHref={area ? areaHref : undefined}
      />

      {/* Mobile: the one action stays within thumb reach. */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-white/95 px-5 py-3 backdrop-blur-md lg:hidden">
        <p className="min-w-0 truncate font-display text-lg font-semibold text-charcoal">
          {priceLabel}
        </p>
        <ApartmentInquiryButton
          apartmentId={apartment.id}
          apartmentTitle={apartment.title}
          priceLabel={priceLabel}
          areaId={area?.id}
          areaName={area ? areaName : undefined}
          className="shrink-0 rounded-xl bg-ocean px-6 py-3 text-sm font-semibold text-white transition hover:bg-ocean-deep"
        />
      </div>
    </div>
  );
}
