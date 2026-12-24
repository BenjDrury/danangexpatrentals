import { getStudioFeedback } from "@/lib/data/studio-feedback";
import { FeedbackCard } from "./FeedbackCard";

export const dynamic = "force-dynamic";

export default async function FeedbackPage() {
  const items = await getStudioFeedback();
  const studioUrl = (process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com").replace(/\/$/, "");
  const open = items?.filter((i) => !i.doneAt) ?? [];
  const done = items?.filter((i) => i.doneAt) ?? [];

  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Feedback</h1>
      <p className="page-lead">What realtors send with the feedback button in Partner Studio. You also get each one by email.</p>
      {!items ? (
        <p className="surface mt-6 px-5 py-6 text-sm text-muted">Could not load the feedback. Reload the page to try again.</p>
      ) : (
        <div className="mt-6 space-y-6">
          {open.length === 0 ? (
            <p className="surface px-5 py-10 text-center text-muted">No open feedback.</p>
          ) : (
            <ul className="space-y-3">
              {open.map((i) => (
                <FeedbackCard key={i.id} item={i} studioUrl={studioUrl} />
              ))}
            </ul>
          )}
          {done.length > 0 ? (
            <details className="surface px-5 py-4">
              <summary className="cursor-pointer text-sm font-semibold text-charcoal">Done ({done.length})</summary>
              <ul className="mt-3 space-y-3">
                {done.map((i) => (
                  <FeedbackCard key={i.id} item={i} studioUrl={studioUrl} />
                ))}
              </ul>
            </details>
          ) : null}
        </div>
      )}
    </div>
  );
}
