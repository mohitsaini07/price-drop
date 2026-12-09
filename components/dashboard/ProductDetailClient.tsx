"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Loader2,
  Package,
  RefreshCw,
  Save,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { retryProductCheck, updateProductSettings } from "@/app/actions";
import { ExportHistoryButton } from "@/components/dashboard/ExportHistoryButton";
import { PriceHistoryChart } from "@/components/dashboard/PriceHistoryChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { computePriceDelta, formatPrice, parsePrice } from "@/lib/utils/price";
import type {
  NotificationRecord,
  PriceCheckLog,
  PriceHistoryPoint,
  Product,
} from "@/lib/types";

interface ProductDetailClientProps {
  product: Product;
  history: PriceHistoryPoint[];
  logs: PriceCheckLog[];
  notifications: NotificationRecord[];
}

export function ProductDetailClient({
  product,
  history,
  logs,
  notifications,
}: ProductDetailClientProps) {
  const [targetInput, setTargetInput] = useState(
    product.target_price !== null ? String(product.target_price) : "",
  );
  const [alertsEnabled, setAlertsEnabled] = useState(product.alerts_enabled);
  const [trackingPaused, setTrackingPaused] = useState(
    product.tracking_status === "paused",
  );
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);

  const currentPrice = Number(product.current_price);
  const previousPrice =
    product.previous_price !== null ? Number(product.previous_price) : null;
  const originalPrice =
    product.original_price !== null ? Number(product.original_price) : null;
  const lowestPrice =
    product.lowest_price !== null ? Number(product.lowest_price) : currentPrice;
  const highestPrice =
    product.highest_price !== null
      ? Number(product.highest_price)
      : currentPrice;

  const delta = computePriceDelta(currentPrice, previousPrice);
  const effectiveOriginalPrice = originalPrice ?? currentPrice;
  const originalDelta = computePriceDelta(currentPrice, effectiveOriginalPrice);
  const strikePrice =
    effectiveOriginalPrice > currentPrice
      ? effectiveOriginalPrice
      : previousPrice !== null && previousPrice !== currentPrice
        ? previousPrice
        : null;

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    let parsedTarget: number | null = null;
    if (targetInput.trim() !== "") {
      parsedTarget = parsePrice(targetInput);
      if (parsedTarget === null) {
        toast.error("Please enter a valid target price.");
        setSaving(false);
        return;
      }
    }

    const res = await updateProductSettings(product.id, {
      target_price: parsedTarget,
      alerts_enabled: alertsEnabled,
      tracking_status: trackingPaused ? "paused" : "active",
    });

    if (res.error) toast.error(res.error);
    else toast.success(res.message ?? "Settings saved.");
    setSaving(false);
  };

  const handleRetryCheck = async () => {
    setChecking(true);
    const res = await retryProductCheck(product.id);
    if (res.error) toast.error(res.error);
    else toast.success(res.message ?? "Price checked.");
    setChecking(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/dashboard/products"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Products
        </Link>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            disabled={checking}
            onClick={handleRetryCheck}
          >
            {checking ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            )}
            Check Price Now
          </Button>
          <Button asChild size="sm" variant="secondary">
            <a href={product.url} target="_blank" rel="noopener noreferrer">
              Open Retailer
              <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
            </a>
          </Button>
        </div>
      </div>

      {/* Product Header Card */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/50 p-2">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                width={112}
                height={112}
                className="h-full w-full object-contain"
              />
            ) : (
              <Package className="h-9 w-9 text-muted-foreground" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                {product.domain}
              </span>
              <Badge variant="secondary" className="text-[11px] capitalize">
                {product.tracking_status}
              </Badge>
              <Badge variant="outline" className="text-[11px] capitalize">
                {product.availability.replace("_", " ")}
              </Badge>
            </div>

            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="font-mono text-3xl font-bold tabular-nums text-foreground">
                {formatPrice(currentPrice, product.currency)}
              </span>

              {strikePrice !== null && (
                <span className="font-mono text-sm text-muted-foreground line-through tabular-nums">
                  {formatPrice(strikePrice, product.currency)}
                </span>
              )}

              {delta.direction === "down" ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-medium text-emerald-400">
                  <TrendingDown className="h-3.5 w-3.5" />
                  {delta.percentChange}% (
                  {formatPrice(delta.diff, product.currency)})
                </span>
              ) : originalDelta.direction === "down" ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-medium text-emerald-400">
                  <TrendingDown className="h-3.5 w-3.5" />
                  {originalDelta.percentChange}% off original
                </span>
              ) : null}

              {delta.direction === "up" && (
                <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 font-mono text-xs font-medium text-rose-400">
                  <TrendingUp className="h-3.5 w-3.5" />+{delta.percentChange}%
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Price Statistics Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-6 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Lowest Recorded
            </p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-400">
              {formatPrice(lowestPrice, product.currency)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Highest Recorded
            </p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
              {formatPrice(highestPrice, product.currency)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Original / MRP
            </p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
              {formatPrice(effectiveOriginalPrice, product.currency)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Last Successful Check
            </p>
            <p className="mt-1 font-mono text-xs font-medium text-foreground">
              {product.last_successful_check_at
                ? new Date(product.last_successful_check_at).toLocaleString()
                : "Pending"}
            </p>
          </div>
        </div>
      </div>

      {/* Chart + Alert Controls */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Price History
              </h2>
              <p className="text-xs text-muted-foreground">
                {history.length} recorded{" "}
                {history.length === 1 ? "entry" : "entries"}
              </p>
            </div>
            <ExportHistoryButton
              rows={history.map((h) => ({
                product_name: product.name,
                domain: product.domain,
                price: Number(h.price),
                currency: h.currency,
                checked_at: h.checked_at,
              }))}
              filename={`${product.domain}-price-history.csv`}
            />
          </div>
          <PriceHistoryChart
            history={history}
            currency={product.currency}
            targetPrice={product.target_price}
            height={300}
          />
        </div>

        <form
          onSubmit={handleSaveSettings}
          className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 lg:col-span-4"
        >
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Alert &amp; Tracking Controls
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Configure target thresholds and monitoring behavior for this
                item.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="detail-target-price"
                className="text-xs font-medium text-muted-foreground"
              >
                Target Price ({product.currency})
              </label>
              <Input
                id="detail-target-price"
                type="number"
                step="0.01"
                min="0"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                placeholder="No target set"
                className="font-mono"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-secondary/40 px-3.5 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">
                  Email Alerts
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Notify when price drops or hits target
                </p>
              </div>
              <input
                type="checkbox"
                checked={alertsEnabled}
                onChange={(e) => setAlertsEnabled(e.target.checked)}
                className="h-4 w-4 accent-emerald-500"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-secondary/40 px-3.5 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">
                  Pause Monitoring
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Skip during scheduled price checks
                </p>
              </div>
              <input
                type="checkbox"
                checked={trackingPaused}
                onChange={(e) => setTrackingPaused(e.target.checked)}
                className="h-4 w-4 accent-amber-500"
              />
            </label>
          </div>

          <Button
            type="submit"
            disabled={saving}
            className="mt-6 w-full bg-emerald-500 text-emerald-950 hover:bg-emerald-400 font-semibold"
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </form>
      </div>

      {/* Logs & Notifications */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-base font-semibold text-foreground">
            Recent Check Logs
          </h2>
          {logs.length === 0 ? (
            <p className="mt-4 text-xs text-muted-foreground">
              No scheduled or manual check logs recorded yet.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {logs.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-secondary/35 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    {log.status === "success" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-rose-400" />
                    )}
                    <div>
                      <p className="font-medium capitalize text-foreground">
                        {log.status}
                        {log.extracted_price !== null &&
                          ` · ${formatPrice(Number(log.extracted_price), product.currency)}`}
                      </p>
                      {log.error_message && (
                        <p className="text-[11px] text-rose-300">
                          {log.error_message}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {new Date(log.checked_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-base font-semibold text-foreground">
            Alert History
          </h2>
          {notifications.length === 0 ? (
            <p className="mt-4 text-xs text-muted-foreground">
              No notifications sent for this product yet.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-secondary/35 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <Bell className="h-4 w-4 text-emerald-400" />
                    <div>
                      <p className="font-medium capitalize text-foreground">
                        {notif.type.replace("_", " ")} ·{" "}
                        {formatPrice(Number(notif.new_price), notif.currency)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        From{" "}
                        {formatPrice(Number(notif.old_price), notif.currency)} ·{" "}
                        Status: {notif.delivery_status}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {new Date(notif.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
