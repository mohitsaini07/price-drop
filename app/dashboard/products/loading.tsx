import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <div className="space-y-8 px-10" aria-busy="true" aria-label="Loading products">
      {/* Page header */}
      <header className="relative border-b border-border pb-7">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="h-px w-7 bg-emerald-400/40" />
              <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="h-10 w-52 rounded-lg" />
            <Skeleton className="mt-3 h-4 w-80 max-w-full" />
          </div>

          <Skeleton className="h-7 w-36 rounded-full" />
        </div>

        {/* Operational summary */}
        <div className="mt-7 grid grid-cols-3 divide-x divide-border overflow-hidden rounded-xl border border-border bg-card/50">
          {[0, 1, 2].map((i) => (
            <div key={i} className="px-3 py-3.5 sm:px-5">
              <Skeleton className="h-2.5 w-24" />
              <Skeleton className="mt-3 h-7 w-12" />
            </div>
          ))}
        </div>
      </header>

      {/* Search & Filter workspace */}
      <section className="rounded-2xl border border-border bg-card/50 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <Skeleton className="h-4 w-36" />
            <Skeleton className="mt-1.5 h-3 w-52" />
          </div>
          <Skeleton className="h-2.5 w-20" />
        </div>

        <div className="grid gap-3 md:grid-cols-12">
          <div className="space-y-2 md:col-span-5">
            <Skeleton className="h-2.5 w-24" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Skeleton className="h-2.5 w-14" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
          <div className="space-y-2 md:col-span-3">
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Skeleton className="h-2.5 w-14" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
      </section>

      {/* Product cards grid */}
      <div className="grid gap-4 xl:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex gap-4 rounded-2xl border border-border bg-card p-5"
          >
            <Skeleton className="h-24 w-24 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-7 w-32" />
              <div className="flex gap-3 pt-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
