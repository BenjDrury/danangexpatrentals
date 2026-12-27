import { metadataFor } from "@/lib/lang/metadata";

export { default } from "@/app/page";

export const revalidate = 60;

export const generateMetadata = metadataFor({
  title: "Apartments and houses for rent in Da Nang",
  description:
    "Apartments and houses for rent in Da Nang and Hoi An, for foreigners. Homes from local agents and owners in one list. Free for renters.",
  path: "/",
});
