"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  BellOff,
  CheckCircle2,
  Loader2,
  Package,
  PauseCircle,
  RefreshCw,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { deleteProduct, retryProductCheck } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { computePriceDelta, formatPrice } from "@/lib/utils/price";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
}

function getStatusBadge(status: Product["tracking_status"]) {
  switch (status) {
    case "active":
      return (
        <Badge className="border-emerald-500/25 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15">
          <CheckCircle2 className="mr-1 h-3 w-3" />
          Active
        </Badge>
      );
    case "paused":
      return (
        <Badge className="border-amber-500/25 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15">
          <PauseCircle className="mr-1 h-3 w-3" />
          Paused
        </Badge>
      );
    case "unavailable":
      return (
        <Badge className="border-zinc-500/30 bg-zinc-500/10 text-zinc-300">
          Out of Stock
        </Badge>
      );
    case "error":
      return (
        <Badge className="border-rose-500/30 bg-rose-500/10 text-rose-400">
          <AlertTriangle className="mr-1 h-3 w-3" />
          Check Failed
        </Badge>
      );
  }
}

export function ProductCard({
  product,
  selectable = false,
  selected = false,
  onToggleSelect,
}: ProductCardProps) {
  const [retrying, setRetrying] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const currentPrice = Number(product.current_price);
  const previousPrice =
    product.previous_price !== null ? Number(product.previous_price) : null;
  const originalPrice =
    product.original_price !== null ? Number(product.original_price) : null;
  const lowestPrice =
    product.lowest_price !== null ? Number(product.lowest_price) : currentPrice;

  const delta = computePriceDelta(currentPrice, previousPrice);
  const effectiveOriginalPrice = originalPrice ?? currentPrice;
  const originalDelta = computePriceDelta(currentPrice, effectiveOriginalPrice);
  const strikePrice =
    effectiveOriginalPrice > currentPrice
      ? effectiveOriginalPrice
      : previousPrice !== null && previousPrice !== currentPrice
        ? previousPrice
        : null;

  const handleRetry = async () => {
    setRetrying(true);
    const res = await retryProductCheck(product.id);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success(res.message ?? "Price checked.");
    }
    setRetrying(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    const res = await deleteProduct(product.id);
    if (res.error) {
      toast.error(res.error);
      setDeleting(false);
    } else {
      toast.success("Product removed.");
      setConfirmOpen(false);
    }
  };

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-2xl border bg-card p-5 transition-all hover:border-white/15 ${
        selected ? "border-emerald-500/50 ring-1 ring-emerald-500/30" : "border-border"
      }`}
    >
      <div>
        {/* Top Row: Selection + Status + Alerts */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {selectable && (
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggleSelect?.(product.id)}
                aria-label={`Select ${product.name}`}
                className="h-4 w-4 rounded border-border bg-secondary accent-emerald-500"
              />
            )}
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {product.domain}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {product.alerts_enabled ? (
              <span
                title="Alerts enabled"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border bg-secondary text-emerald-400"
              >
                <Bell className="h-3.5 w-3.5" />
              </span>
            ) : (
              <span
                title="Alerts paused"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground"
              >
                <BellOff className="h-3.5 w-3.5" />
              </span>
            )}
            {getStatusBadge(product.tracking_status)}
          </div>
        </div>

        {/* Product Info */}
        <Link
          href={`/dashboard/products/${product.id}`}
          className="flex gap-4 group/link"
        >
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/50 p-1.5">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                width={80}
                height={80}
                className="h-full w-full object-contain"
              />
            ) : (
              <Package className="h-7 w-7 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground group-hover/link:text-emerald-400 transition-colors">
              {product.name}
            </h3>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
              <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
                {formatPrice(currentPrice, product.currency)}
              </span>

              {strikePrice !== null && (
                <span
                  title={
                    originalPrice !== null && originalPrice > currentPrice
                      ? "Original / MRP price"
                      : "Previous recorded price"
                  }
                  className="font-mono text-xs text-muted-foreground line-through tabular-nums"
                >
                  {formatPrice(strikePrice, product.currency)}
                </span>
              )}

              {delta.direction === "down" ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-xs font-medium text-emerald-400 tabular-nums">
                  <TrendingDown className="h-3 w-3" />
                  {delta.percentChange}%
                </span>
              ) : originalDelta.direction === "down" ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-xs font-medium text-emerald-400 tabular-nums">
                  <TrendingDown className="h-3 w-3" />
                  {originalDelta.percentChange}%
                </span>
              ) : null}

              {delta.direction === "up" && (
                <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-1.5 py-0.5 font-mono text-xs font-medium text-rose-400 tabular-nums">
                  <TrendingUp className="h-3 w-3" />+{delta.percentChange}%
                </span>
              )}
            </div>
          </div>
        </Link>
      </div>

      {/* Bottom Metrics & Actions */}
      <div className="mt-5 border-t border-border pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span>
              Lowest:{" "}
              <strong className="font-mono font-medium text-foreground tabular-nums">
                {formatPrice(lowestPrice, product.currency)}
              </strong>
            </span>
            <span>
              Original:{" "}
              <strong className="font-mono font-medium text-foreground tabular-nums">
                {formatPrice(effectiveOriginalPrice, product.currency)}
              </strong>
            </span>
          </div>
          <span className="font-mono text-[11px]">
            {product.last_successful_check_at
              ? `Checked ${new Date(product.last_successful_check_at).toLocaleDateString()}`
              : "Pending check"}
          </span>
        </div>

        {product.last_error && product.tracking_status === "error" && (
          <p className="mt-2 truncate rounded-md bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-300">
            {product.last_error}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Button asChild size="sm" variant="secondary" className="h-8 text-xs">
              <Link href={`/dashboard/products/${product.id}`}>Details</Link>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={retrying}
              onClick={handleRetry}
              className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
              title="Check price now"
            >
              {retrying ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span className="ml-1.5">Check</span>
            </Button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              asChild
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
              title="Open retailer page"
            >
              <a href={product.url} target="_blank" rel="noopener noreferrer">
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmOpen(true)}
              className="h-8 w-8 p-0 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-400"
              title="Remove product"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove tracked product?</DialogTitle>
            <DialogDescription>
              This will permanently delete &ldquo;{product.name}&rdquo; and its
              recorded price history.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex justify-end gap-2">
            <Button
              variant="ghost"
              disabled={deleting}
              onClick={() => setConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Removing...
                </>
              ) : (
                "Remove Product"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
