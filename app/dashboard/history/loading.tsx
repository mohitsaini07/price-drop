import { Skeleton } from "@/components/ui/skeleton";

export default function PriceHistoryLoading() {
  return (
    <div className="space-y-6 px-10" aria-busy="true" aria-label="Loading price history">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Skeleton className="h-8 w-40 rounded-lg" />
          <Skeleton className="mt-2 h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="grid grid-cols-4 gap-4 border-b border-border bg-secondary/40 px-5 py-3.5">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3.5 w-20" />
        </div>

        <div className="divide-y divide-border">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="grid grid-cols-4 items-center gap-4 px-5 py-4">
              <Skeleton className="h-4 w-44 max-w-full" />
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3.5 w-32" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
