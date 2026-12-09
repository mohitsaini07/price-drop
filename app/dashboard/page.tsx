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
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 4);

  const recentlyUpdated = [...products]
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    )
    .slice(0, 4);

  return (
    <main className="space-y-9 pb-10 sm:px-10">
      {/* Page introduction */}
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-px w-6 bg-emerald-400" />
            <span className="font-mono text-[9px] font-medium tracking-[0.2em] text-emerald-400">
              YOUR WORKSPACE / OVERVIEW
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
            Overview<span className="text-emerald-400">.</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your price watchlist at a glance, {userProfile?.displayName ?? "there"}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline" size="sm" className="h-10 rounded-xl border-border px-4 hover:bg-secondary">
            <Link href="/dashboard/history">
              Price history
              <ArrowUpRight className="ml-2 h-3.5 w-3.5" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="h-10 rounded-xl border-border px-4 hover:bg-secondary">
            <Link href="/dashboard/products">
              Manage products
              <ArrowUpRight className="ml-2 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </header>

      {/* Snapshot metrics */}
      <section aria-label="Dashboard metrics" className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[9px] font-medium tracking-[0.18em] text-muted-foreground">
            WATCHLIST SNAPSHOT
          </p>
          <span className="text-[10px] text-muted-foreground">
            {stats.activeTracked} active monitors
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Tracked products"
            value={stats.totalTracked}
            detail={`${stats.activeTracked} active · ${stats.errorCount} need attention`}
            icon={Package}
            accent="neutral"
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
            detail="At or below configured thresholds"
            icon={Target}
            accent="amber"
          />
          <MetricCard
            label="Potential savings"
            value={formatPrice(stats.totalPotentialSavings, stats.primaryCurrency)}
            detail="Compared with recorded high / original price"
            icon={Wallet}
            accent="green"
            featured
          />
        </div>
      </section>

      {products.length === 0 ? (
        /* Empty state */
        <section className="relative isolate overflow-hidden rounded-3xl border border-dashed border-emerald-500/25 bg-card px-6 py-16 text-center sm:px-10">
          <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-64 w-96 -translate-x-1/2 rounded-full bg-emerald-500/[0.07] blur-[90px]" />
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400 shadow-[0_0_35px_rgba(16,185,129,0.08)]">
            <TrendingDown className="h-6 w-6" />
          </div>
          <p className="mt-6 font-mono text-[9px] tracking-[0.2em] text-emerald-400">
            YOUR WATCHLIST STARTS HERE
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Make your first product count.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted-foreground">
            Add a product URL to capture its current price, build a real price history,
            and get notified when it reaches a price worth buying.
          </p>
          <div className="mt-7 flex justify-center">
            <AddProductDialog triggerLabel="Track your first product" />
          </div>
        </section>
      ) : (
        <>
          {/* Main intelligence area */}
          <section className="grid gap-4 xl:grid-cols-12">
            <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 xl:col-span-8">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.18em] text-emerald-400">
                    MARKET MOVEMENT
                  </p>
                  <h2 className="mt-2 text-base font-semibold text-foreground">
                    Price history overview
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Recorded price movement across your tracked products.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-2.5 py-1.5 text-[9px] font-medium text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Historical records
                </span>
              </div>
              <OverviewPriceChart products={products} history={allHistory} />
            </div>

            {/* Recent alerts */}
            <aside className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-5 sm:p-6 xl:col-span-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.18em] text-emerald-400">
                    ACTIVITY FEED
                  </p>
                  <h2 className="mt-2 text-base font-semibold text-foreground">
                    Recent alerts
                  </h2>
                </div>
                <Link
                  href="/dashboard/notifications"
                  aria-label="View all notifications"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-500/25 hover:text-emerald-400"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {notifications.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-secondary/50 text-muted-foreground">
                    <Bell className="h-5 w-5" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-foreground">
                    No alerts yet
                  </p>
                  <p className="mt-1 max-w-52.5 text-xs leading-5 text-muted-foreground">
                    Price notifications will appear here when tracked products meet your alert conditions.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-2.5">
                  {notifications.slice(0, 5).map((notification) => (
                    <Link
                      key={notification.id}
                      href={`/dashboard/products/${notification.product_id}`}
                      className="group block rounded-xl border border-border/80 bg-secondary/25 p-3 transition-all duration-200 hover:border-emerald-500/25 hover:bg-emerald-500/[0.035]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="line-clamp-1 text-xs font-medium text-foreground transition-colors group-hover:text-emerald-400">
                          {notification.product?.name ?? "Tracked product"}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-emerald-400">
                          {formatPrice(Number(notification.new_price), notification.currency)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-muted-foreground">
                          From {formatPrice(Number(notification.old_price), notification.currency)}
                        </span>
                        <span className="shrink-0 font-mono text-[9px] text-muted-foreground/70">
                          {new Date(notification.created_at).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {notifications.length > 0 && (
                <Link
                  href="/dashboard/notifications"
                  className="mt-auto flex items-center justify-between border-t border-border pt-4 text-xs font-medium text-muted-foreground transition-colors hover:text-emerald-400"
                >
                  Open notification history
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </aside>
          </section>

          {/* Recent price drops */}
          {recentDrops.length > 0 && (
            <section className="space-y-4">
              <SectionHeading
                eyebrow="BUYING OPPORTUNITIES"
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

          {/* Recently updated products */}
          <section className="space-y-4">
            <SectionHeading
              eyebrow="WATCHLIST"
              title="Recently updated products"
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

      {/* Attention notice */}
      {stats.errorCount > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.045] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <CircleAlert className="h-4 w-4 shrink-0 text-rose-400" />
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">
                {stats.errorCount} {stats.errorCount === 1 ? "product needs" : "products need"} attention.
              </span>{" "}
              Some price checks could not be completed.
            </p>
          </div>
          <Link
            href="/dashboard/products"
            className="inline-flex items-center gap-1 text-xs font-medium text-rose-400 transition-colors hover:text-rose-300"
          >
            Review products
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </main>
  );
}
