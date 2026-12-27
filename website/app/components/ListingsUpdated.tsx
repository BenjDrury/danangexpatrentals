import { T } from "@/components/T";
import { factsDate } from "@/lib/home-facts";

/** The day a listing on the page was last posted or confirmed. */
export function ListingsUpdated({ date, className = "" }: { date?: string | null; className?: string }) {
  if (!date) return null;
  return (
    <p className={`text-sm text-muted ${className}`}>
      <T en="Listings last updated" vi="Tin đăng cập nhật lần cuối" />{" "}
      <time dateTime={date}>
        <T en={factsDate(date, "en")} vi={factsDate(date, "vi")} />
      </time>
    </p>
  );
}
