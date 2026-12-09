import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardOverviewLoading() {
  return (
    <main className="space-y-9 pb-10 px-10" aria-busy="true" aria-label="Loading overview">
      {/* Page introduction */}
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-px w-6 bg-emerald-400/40" />
            <Skeleton className="h-3 w-36" />
          </div>
          <Skeleton className="h-10 w-44 rounded-lg" />
          <Skeleton className="mt-3 h-4 w-64" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Skeleton className="h-10 w-32 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      </header>

      {/* Snapshot metrics */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`rounded-2xl border p-5 ${
                i === 3
                  ? "border-emerald-500/20 bg-card"
                  : "border-border bg-card"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-9 w-9 rounded-xl" />
              </div>
              <Skeleton className="mt-5 h-8 w-24" />
              <Skeleton className="mt-3 h-3 w-44" />
            </div>
          ))}
        </div>
      </section>

      {/* Main intelligence area */}
      <section className="grid gap-4 xl:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 xl:col-span-8">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <Skeleton className="h-2.5 w-28" />
              <Skeleton className="mt-2.5 h-5 w-44" />
              <Skeleton className="mt-1.5 h-3.5 w-64" />
            </div>
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
          <Skeleton className="h-[280px] w-full rounded-xl" />
        </div>

        <aside className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6 xl:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Skeleton className="h-2.5 w-24" />
              <Skeleton className="mt-2.5 h-5 w-28" />
            </div>
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>

          <div className="mt-5 space-y-2.5">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-border/80 bg-secondary/25 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-3.5 w-36" />
                  <Skeleton className="h-3.5 w-14" />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <Skeleton className="h-2.5 w-20" />
                  <Skeleton className="h-2.5 w-12" />
                </div>
              </div>
            ))}
          </div>
        </aside>
      </section>

      {/* Recently updated products */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <Skeleton className="mb-2 h-2.5 w-20" />
            <Skeleton className="h-6 w-52" />
          </div>
          <Skeleton className="h-4 w-28" />
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="flex gap-4 rounded-2xl border border-border bg-card p-5"
            >
              <Skeleton className="h-24 w-24 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-2.5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-7 w-28" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
