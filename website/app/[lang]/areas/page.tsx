import { metadataFor } from "@/lib/lang/metadata";

export { default } from "@/app/areas/page";

export const revalidate = 60;

export const generateMetadata = metadataFor({
  title: "Da Nang neighbourhood guides",
  description:
    "Editorial guides to Da Nang neighbourhoods for expats: My An, An Thuong, Son Tra, Hai Chau, and quieter coastal areas.",
  path: "/areas",
});
