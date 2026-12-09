import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CircleAlert,
  Package,
  Target,
  TrendingDown,
  Wallet,
} from "lucide-react";

import {
  computeDashboardStats,
  getAllUserPriceHistory,
  getUserNotifications,
  getUserProducts,
} from "@/lib/services/products";
import { formatPrice } from "@/lib/utils/price";
import { AddProductDialog } from "@/components/dashboard/AddProductDialog";
import { OverviewPriceChart } from "@/components/dashboard/OverviewPriceChart";
import { ProductCard } from "@/components/dashboard/ProductCard";
import { Button } from "@/components/ui/button";
import { getUserProfile } from "@/lib/utils/user";
import { createClient } from "@/utils/supabase/server";

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  accent,
  featured = false,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  accent: "neutral" | "green" | "amber" | "rose";
  featured?: boolean;
}) {
  const accents = {
    neutral: "text-muted-foreground bg-secondary border-border",
    green: "text-emerald-400 bg-emerald-500/[0.08] border-emerald-500/15",
    amber: "text-amber-400 bg-amber-500/[0.08] border-amber-500/15",
    rose: "text-rose-400 bg-rose-500/[0.08] border-rose-500/15",
  };

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/25 ${
        featured
          ? "border-emerald-500/20 bg-linear-to-br from-emerald-500/10 via-card to-card"
          : "border-border bg-card"
      }`}
    >
      {featured && (
        <div className="pointer-events-none absolute -right-12 -top-16 h-36 w-36 rounded-full bg-emerald-400/9 blur-3xl" />
      )}

      <div className="relative flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${accents[accent]}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>

      <p className={`relative mt-5 truncate font-mono text-[30px] font-semibold leading-none tracking-[-0.055em] tabular-nums ${featured ? "text-emerald-300" : "text-foreground"}`}>
        {value}
      </p>
      <p className="relative mt-3 text-[11px] leading-relaxed text-muted-foreground">
        {detail}
      </p>
    </article>
  );
}

function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel,
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className="mb-2 font-mono text-[9px] font-medium tracking-[0.18em] text-emerald-400">
            {eyebrow}
          </p>
        )}
        <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
          {title}
        </h2>
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className="group inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-emerald-400"
        >
          {linkLabel}
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export default async function DashboardOverviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userProfile = getUserProfile(user);

  const [products, allHistory, notifications] = await Promise.all([
    getUserProducts(),
    getAllUserPriceHistory(),
    getUserNotifications(),
  ]);

  const stats = computeDashboardStats(products);

  const recentDrops = products
    .filter(
      (product) =>
        product.previous_price !== null &&
        Number(product.current_price) < Number(product.previous_price)
    )
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() -
        new Date(a.updated_at).getTime()
    )
    .slice(0, 4);

  const recentlyUpdated = [...products]
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() -
        new Date(a.updated_at).getTime()
    )
    .slice(0, 4);

  return (
    <main className="space-y-8 pb-10 sm:space-y-10">
      {/* Page heading */}
      <header className="flex flex-col justify-between gap-5 border-b border-border/80 pb-7 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Personal workspace
            </p>
          </div>

          <h1 className="text-3xl font-semibold tracking-[-0.05em] text-foreground sm:text-[38px]">
            Overview<span className="text-emerald-400">.</span>
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Welcome back, {userProfile?.displayName ?? "there"}. Here&apos;s what&apos;s happening with your watchlist.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-10 rounded-lg border-border px-4"
          >
            <Link href="/dashboard/products">
              <Package className="mr-2 h-4 w-4" />
              Manage products
            </Link>
          </Button>
          <AddProductDialog />
        </div>
      </header>

      {/* Key metrics */}
      <section aria-label="Dashboard metrics" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xs font-semibold text-foreground">
            Your watchlist
          </h2>
          <p className="text-[11px] text-muted-foreground">
            {stats.activeTracked} active monitors
          </p>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border xl:grid-cols-4">
          <MetricCard
            label="Tracked products"
            value={stats.totalTracked}
            detail={`${stats.activeTracked} active · ${stats.errorCount} need attention`}
            icon={Package}
          />
          <MetricCard
            label="Recent price drops"
            value={stats.recentDropsCount}
            detail="Below the previous recorded check"
            icon={TrendingDown}
            accent="green"
          />
          <MetricCard
            label="Target prices reached"
            value={stats.targetReachedCount}
            detail="At or below your configured targets"
            icon={Target}
            accent="amber"
          />
          <MetricCard
            label="Potential savings"
            value={formatPrice(
              stats.totalPotentialSavings,
              stats.primaryCurrency
            )}
            detail="Compared with recorded high / original price"
            icon={Wallet}
            accent="green"
            featured
          />
        </div>
      </section>

      {products.length === 0 ? (
        /* Empty state */
        <section className="relative overflow-hidden rounded-2xl border border-border bg-card">
          <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:p-12">
            <div className="max-w-xl">
              <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <TrendingDown className="h-5 w-5" />
              </div>

              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-400">
                Your watchlist starts here
              </p>

              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
                Make every purchase count.
              </h2>

              <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
                Add a product to start tracking its price. Build your price
                history and get notified when it reaches a price worth buying.
              </p>

              <div className="mt-6">
                <AddProductDialog triggerLabel="Track your first product" />
              </div>
            </div>

            <div className="hidden w-64 border-l border-border pl-9 lg:block">
              <div className="space-y-6">
                {[
                  ["01", "Add a product", "Paste a supported product URL."],
                  ["02", "Monitor prices", "Keep track of price movements."],
                  ["03", "Get notified", "Know when your target is reached."],
                ].map(([number, title, description]) => (
                  <div key={number} className="flex gap-3">
                    <span className="pt-0.5 font-mono text-[11px] text-emerald-400">
                      {number}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        {title}
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                        {description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Analytics and recent alerts */}
          <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.85fr)]">
            <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Analytics
                  </p>
                  <h2 className="mt-1.5 text-base font-semibold tracking-tight text-foreground">
                    Price movement
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Recorded price activity across your watchlist.
                  </p>
                </div>

                <span className="inline-flex items-center gap-2 rounded-md border border-border px-2.5 py-1.5 text-[10px] font-medium text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Historical records
                </span>
              </div>

              <div className="p-3 sm:p-5">
                <OverviewPriceChart
                  products={products}
                  history={allHistory}
                />
              </div>
            </div>

            <aside className="flex min-w-0 flex-col rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Updates
                  </p>
                  <h2 className="mt-1.5 text-base font-semibold tracking-tight text-foreground">
                    Recent alerts
                  </h2>
                </div>

                <Link
                  href="/dashboard/notifications"
                  aria-label="View all notifications"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {notifications.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
                    <Bell className="h-4 w-4" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-foreground">
                    Nothing to report yet
                  </p>
                  <p className="mt-1 max-w-[220px] text-xs leading-5 text-muted-foreground">
                    Price notifications will appear here when tracked products
                    meet your alert conditions.
                  </p>
                </div>
              ) : (
                <div className="flex-1 divide-y divide-border px-5">
                  {notifications.slice(0, 5).map((notification) => (
                    <Link
                      key={notification.id}
                      href={`/dashboard/products/${notification.product_id}`}
                      className="group block py-4 first:pt-4 last:pb-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="line-clamp-1 text-xs font-medium text-foreground transition-colors group-hover:text-emerald-400">
                            {notification.product?.name ?? "Tracked product"}
                          </p>
                          <p className="mt-1.5 text-[10px] text-muted-foreground">
                            {formatPrice(
                              Number(notification.old_price),
                              notification.currency
                            )}
                            <span className="mx-1.5 text-muted-foreground/50">
                              →
                            </span>
                            {formatPrice(
                              Number(notification.new_price),
                              notification.currency
                            )}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="font-mono text-xs font-semibold tabular-nums text-emerald-400">
                            {formatPrice(
                              Number(notification.new_price),
                              notification.currency
                            )}
                          </p>
                          <p className="mt-1.5 text-[10px] text-muted-foreground">
                            {new Date(notification.created_at).toLocaleDateString(
                              "en-IN",
                              { day: "2-digit", month: "short" }
                            )}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {notifications.length > 0 && (
                <Link
                  href="/dashboard/notifications"
                  className="flex items-center justify-between border-t border-border px-5 py-3.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/40 hover:text-foreground"
                >
                  View notification history
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </aside>
          </section>

          {/* Recent drops */}
          {recentDrops.length > 0 && (
            <section className="space-y-4">
              <SectionHeading
                eyebrow="Buying opportunities"
                title="Recent price drops"
                href="/dashboard/products?movement=dropped"
                linkLabel="View all drops"
              />

              <div className="grid gap-4 xl:grid-cols-2">
                {recentDrops.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {/* Recently updated */}
          <section className="space-y-4">
            <SectionHeading
              eyebrow="Your collection"
              title="Recently updated"
              href="/dashboard/products"
              linkLabel={`All products · ${products.length}`}
            />

            <div className="grid gap-4 xl:grid-cols-2">
              {recentlyUpdated.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </>
      )}

      {/* Tracking errors */}
      {stats.errorCount > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.04] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <CircleAlert className="h-4 w-4 shrink-0 text-rose-400" />
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">
                {stats.errorCount}{" "}
                {stats.errorCount === 1 ? "product needs" : "products need"}{" "}
                attention.
              </span>{" "}
              Some price checks could not be completed.
            </p>
          </div>

          <Link
            href="/dashboard/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 transition-colors hover:text-rose-300"
          >
            Review products
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </main>
  );
}
