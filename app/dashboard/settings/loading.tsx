import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsLoading() {
  return (
    <main className="w-full pb-12 px-10" aria-busy="true" aria-label="Loading settings">
      {/* Page heading */}
      <header className="border-b border-border pb-7">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-px w-6 bg-emerald-400/40" />
          <Skeleton className="h-3 w-36" />
        </div>
        <Skeleton className="h-10 w-36 rounded-lg" />
        <Skeleton className="mt-3 h-4 w-72 max-w-full" />
      </header>

      <div className="mt-8 space-y-8">
        {/* Account */}
        <section>
          <div className="mb-3 space-y-1.5">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3.5 w-48" />
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-4">
              <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3.5 w-48" />
              </div>
              <Skeleton className="h-7 w-32 rounded-full" />
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section>
          <div className="mb-3 space-y-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3.5 w-52" />
          </div>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex items-center justify-between gap-5 border-b border-border px-5 py-5 sm:px-6">
              <div className="space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3.5 w-60" />
              </div>
              <Skeleton className="h-6 w-11 rounded-full" />
            </div>
            <div className="border-b border-border bg-secondary/20 px-5 py-3 sm:px-6">
              <Skeleton className="h-3 w-20" />
            </div>
            <div className="divide-y divide-border">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-5 px-5 py-4 sm:px-6"
                >
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3.5 w-72 max-w-full" />
                  </div>
                  <Skeleton className="h-6 w-11 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Delivery preferences */}
        <section>
          <div className="mb-3 space-y-1.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3.5 w-64" />
          </div>
          <div className="rounded-2xl border border-border bg-card">
            <div className="grid gap-6 p-5 sm:grid-cols-2 sm:gap-8 sm:p-6">
              {[0, 1].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-full rounded-md" />
                  <Skeleton className="h-3 w-56" />
                </div>
              ))}
            </div>
            <div className="border-t border-border px-5 py-3.5 sm:px-6">
              <Skeleton className="h-3 w-80 max-w-full" />
            </div>
          </div>
        </section>

        {/* Save bar */}
        <footer className="flex flex-col-reverse gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </footer>
      </div>
    </main>
  );
}
