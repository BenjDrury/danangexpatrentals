export default function ListingsLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-7 w-32 animate-pulse rounded bg-sand-deep/50" />
          <div className="h-4 w-56 animate-pulse rounded bg-sand-deep/30" />
        </div>
        <div className="h-8 w-28 animate-pulse rounded-md bg-sand-deep/40" />
      </div>
      <div className="h-9 w-64 animate-pulse rounded-md bg-sand-deep/30" />
      <div className="divide-y divide-line/70 overflow-hidden rounded-lg border border-line/80 bg-white/60">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-3 py-2.5">
            <div className="h-12 w-16 animate-pulse rounded bg-sand-deep/40" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/5 animate-pulse rounded bg-sand-deep/45" />
              <div className="h-3 w-3/5 animate-pulse rounded bg-sand-deep/30" />
            </div>
            <div className="h-5 w-16 animate-pulse rounded bg-sand-deep/35" />
          </div>
        ))}
      </div>
    </div>
  );
}
