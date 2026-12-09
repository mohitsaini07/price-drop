import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetailLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading product details">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-9 w-36 rounded-lg" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
      </div>

      {/* Product Header Card */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Skeleton className="h-28 w-28 shrink-0 rounded-xl" />

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-7 w-3/4" />
            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-6 w-28 rounded-md" />
            </div>
          </div>
        </div>

        {/* Price Statistics Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-6 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-border bg-secondary/40 p-3.5"
            >
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-2.5 h-6 w-20" />
            </div>
          ))}
        </div>
      </div>

      {/* Chart + Alert Controls */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <Skeleton className="h-5 w-28" />
              <Skeleton className="mt-1.5 h-3.5 w-24" />
            </div>
            <Skeleton className="h-9 w-28 rounded-lg" />
          </div>
          <Skeleton className="h-[280px] w-full rounded-xl" />
        </div>

        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 lg:col-span-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
