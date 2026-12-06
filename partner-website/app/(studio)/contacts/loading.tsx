export default function ContactsLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <div className="h-7 w-32 animate-pulse rounded bg-sand-deep/50" />
      <div className="divide-y divide-line/70 overflow-hidden rounded-lg border border-line/80 bg-white/60">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <div className="h-9 w-9 animate-pulse rounded-full bg-sand-deep/40" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 animate-pulse rounded bg-sand-deep/45" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-sand-deep/30" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
