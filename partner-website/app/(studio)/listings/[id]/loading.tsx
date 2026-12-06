export default function ListingDetailLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <div className="space-y-2">
        <div className="h-4 w-20 animate-pulse rounded bg-sand-deep/30" />
        <div className="h-7 w-72 max-w-full animate-pulse rounded bg-sand-deep/50" />
        <div className="h-4 w-48 animate-pulse rounded bg-sand-deep/30" />
      </div>
      <div className="h-9 w-80 max-w-full animate-pulse rounded-md bg-sand-deep/30" />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="aspect-[16/9] animate-pulse rounded-lg bg-sand-deep/35" />
        <div className="h-64 animate-pulse rounded-lg bg-sand-deep/25" />
      </div>
    </div>
  );
}
