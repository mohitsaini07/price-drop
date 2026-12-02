import Link from "next/link";
import {
  ArrowRight,
  Bell,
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
import { computePriceDelta, formatPrice } from "@/lib/utils/price";
import { AddProductDialog } from "@/components/dashboard/AddProductDialog";
import { PriceHistoryChart } from "@/components/dashboard/PriceHistoryChart";
import { ProductCard } from "@/components/dashboard/ProductCard";
import { Button } from "@/components/ui/button";
import { getUserProfile } from "@/lib/utils/user";
import { createClient } from "@/utils/supabase/server";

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
      (p) =>
        p.previous_price !== null &&
        Number(p.current_price) < Number(p.previous_price)
    )
    .slice(0, 4);

  const recentlyUpdated = [...products]
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    )
    .slice(0, 4);

  // Aggregate recent price history for overview chart (latest product or combined ticks)
  const overviewHistory = allHistory.slice(-30);

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitoring {stats.totalTracked} tracked{" "}
            {stats.totalTracked === 1 ? "product" : "products"} for{" "}
            <span className="font-medium text-foreground">
              {userProfile?.displayName ?? "you"}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/products">
              Manage All
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
          <AddProductDialog />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Total Tracked</span>
            <Package className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-foreground">
            {stats.totalTracked}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {stats.activeTracked} active · {stats.errorCount} attention
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Recent Price Drops</span>
            <TrendingDown className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-emerald-400">
            {stats.recentDropsCount}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Below previous recorded check
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Target Prices Hit</span>
            <Target className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-foreground">
            {stats.targetReachedCount}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            At or below configured threshold
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Potential Savings</span>
            <Wallet className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-foreground">
            {formatPrice(stats.totalPotentialSavings, stats.primaryCurrency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            vs. recorded high / original price
          </p>
        </div>
      </div>

      {/* Empty Onboarding State */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
            <TrendingDown className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            Start tracking your first product
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Paste any product URL to capture its current price, build real historical
            charts, and receive instant alerts when the price drops.
          </p>
          <div className="mt-6">
            <AddProductDialog triggerLabel="Add First Product" />
          </div>
        </div>
      ) : (
        <>
          {/* Price Movement + Recent Activity */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-8">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    Recorded Price Movement
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Latest {overviewHistory.length} verified price ticks across your catalog
                  </p>
                </div>
                <Link
                  href="/dashboard/history"
                  className="text-xs font-medium text-emerald-400 hover:underline"
                >
                  Full ledger
                </Link>
              </div>
              <PriceHistoryChart
                history={overviewHistory}
                currency={stats.primaryCurrency}
                height={250}
              />
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-4">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-foreground">
                  Recent Alerts
                </h2>
                <Link
                  href="/dashboard/notifications"
                  className="text-xs font-medium text-emerald-400 hover:underline"
                >
                  View all
                </Link>
              </div>

              {notifications.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center text-center text-xs text-muted-foreground">
                  <Bell className="mb-2 h-5 w-5 text-muted-foreground/60" />
                  No price alerts triggered yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.slice(0, 5).map((notif) => (
                    <Link
                      key={notif.id}
                      href={`/dashboard/products/${notif.product_id}`}
                      className="block rounded-xl border border-border bg-secondary/40 p-3 transition-colors hover:border-white/15"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-medium text-foreground">
                          {notif.product?.name ?? "Tracked Product"}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] font-semibold text-emerald-400">
                          {formatPrice(Number(notif.new_price), notif.currency)}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Dropped from{" "}
                        {formatPrice(Number(notif.old_price), notif.currency)} ·{" "}
                        {new Date(notif.created_at).toLocaleDateString()}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Price Drops */}
          {recentDrops.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">
                  Recent Price Drops
                </h2>
                <Link
                  href="/dashboard/products?movement=dropped"
                  className="text-xs font-medium text-emerald-400 hover:underline"
                >
                  View all drops
                </Link>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {recentDrops.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {/* Recently Updated Products */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                Recently Updated Products
              </h2>
              <Link
                href="/dashboard/products"
                className="text-xs font-medium text-emerald-400 hover:underline"
              >
                All products ({products.length})
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {recentlyUpdated.map((product) => {
                const delta = computePriceDelta(
                  Number(product.current_price),
                  product.previous_price !== null
                    ? Number(product.previous_price)
                    : null
                );
                void delta;
                return <ProductCard key={product.id} product={product} />;
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
