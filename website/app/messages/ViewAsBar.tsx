import Link from "@/components/Link";
import { stopViewAs } from "@/app/actions/view-as";

/** Shows an admin whose pages they are looking at. Above the message box, so a chat on a phone stays usable. */
export function ViewAsBar({ email }: { email: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[70] flex justify-center px-3 lg:bottom-4">
      <div className="pointer-events-auto flex max-w-full items-center gap-3 rounded-full bg-charcoal py-1.5 pl-4 pr-2 text-sm text-white shadow-lg">
        <span className="ph-no-capture min-w-0 truncate">
          Viewing as <b>{email}</b>
        </span>
        <Link href="/messages/view-as" prefetch={false} className="shrink-0 py-1 font-semibold underline underline-offset-2">
          Change
        </Link>
        <form action={stopViewAs} className="shrink-0">
          <button type="submit" className="rounded-full bg-white px-3 py-1 font-semibold text-charcoal">
            Stop
          </button>
        </form>
      </div>
    </div>
  );
}
