import { loadQuickListing } from "@/lib/data/quick-listing";
import { QuickListingView } from "./QuickListingView";

export const dynamic = "force-dynamic";

/** Opened from a reminder email: answer for one listing without signing in. */
export default async function QuickListingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const loaded = await loadQuickListing(token);
  return (
    <main className="mx-auto max-w-md px-5 py-12">
      <QuickListingView
        token={token}
        listing={loaded.ok ? loaded.listing : null}
        problem={loaded.ok ? null : loaded.reason}
      />
    </main>
  );
}
