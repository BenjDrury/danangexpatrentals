import { browseMetadata, type BrowseSearchParams } from "@/app/apartments/load";

export { default } from "@/app/apartments/page";

export function generateMetadata({ searchParams }: { searchParams: BrowseSearchParams }) {
  return browseMetadata(searchParams, "vi");
}
