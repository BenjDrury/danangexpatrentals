import { metadataFor } from "@/lib/lang/metadata";

export { default } from "@/app/areas/page";

export const revalidate = 60;

export const generateMetadata = metadataFor({
  title: "Da Nang neighbourhoods: areas and rents compared",
  description:
    "Where to live in Da Nang and Hoi An: today’s typical rents by area, the walk to the beach, and a guide to An Thuong, My An, Son Tra, Hai Chau and Hoa Hai.",
  path: "/areas",
});
