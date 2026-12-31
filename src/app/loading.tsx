export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-label="Loading">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-neutral-200/70" />
      <div className="mt-6 h-5 w-96 max-w-full animate-pulse rounded-lg bg-neutral-200/70" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white">
            <div className="aspect-[4/3] animate-pulse bg-neutral-200/70" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-24 animate-pulse rounded bg-neutral-200/70" />
              <div className="h-4 w-full animate-pulse rounded bg-neutral-200/70" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-200/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
