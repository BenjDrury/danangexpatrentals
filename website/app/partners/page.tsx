import type { Metadata } from "next";
import { PartnersPageContent } from "./PartnersPageContent";
import { breadcrumbJsonLd, buildPageMetadata, partnerProgramJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "For agents & owners",
  description:
    "Realtors, agents and owners: apply to work with Da Nang Expat Rentals directly. We connect your available apartments with international renters looking for short and long stays.",
  path: "/partners",
});

export default function PartnersPage() {
  const jsonLd = [
    partnerProgramJsonLd(),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "For agents & owners", path: "/partners" },
    ]),
  ];
  return (
    <>
      {jsonLd.map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}
      <PartnersPageContent />
    </>
  );
}
