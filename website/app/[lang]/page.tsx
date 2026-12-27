import { metadataFor } from "@/lib/lang/metadata";

export { default } from "@/app/page";

export const revalidate = 60;

export const generateMetadata = metadataFor({
  title: "Apartments and houses for rent in Da Nang",
  description:
    "Apartments and houses for rent in Da Nang and Hoi An from local agents and owners, with neighbourhood guides. Free for renters, with a reply within 24 hours.",
  path: "/",
});
