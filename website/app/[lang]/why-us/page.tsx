import { metadataFor } from "@/lib/lang/metadata";

export { default } from "@/app/why-us/page";

export const revalidate = 3600;

export const generateMetadata = metadataFor({
  title: "Who we are and what we do",
  description:
    "A free website for foreigners renting in Da Nang and Hoi An, run by Benji. We ask the agent if a home is still free and put you in touch.",
  path: "/why-us",
});
