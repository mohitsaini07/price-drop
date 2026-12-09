"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  Bell,
  BellOff,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Package,
  PauseCircle,
  RefreshCw,
  Trash2,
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
        <Badge className="border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400 hover:bg-emerald-500/[0.12]">
          <CheckCircle2 className="mr-1 h-3 w-3" />
          Active
        </Badge>
      );
    case "paused":
      return (
        <Badge className="border-amber-500/20 bg-amber-500/[0.08] text-amber-400 hover:bg-amber-500/[0.12]">
          <PauseCircle className="mr-1 h-3 w-3" />
          Paused
        </Badge>
      );
    case "unavailable":
      return (
        <Badge className="border-zinc-500/20 bg-zinc-500/[0.08] text-zinc-400">
          Out of stock
        </Badge>
      );
    case "error":
      return (
        <Badge className="border-rose-500/20 bg-rose-500/[0.08] text-rose-400">
          <AlertTriangle className="mr-1 h-3 w-3" />
          Check failed
        </Badge>
      );
    default:
      return null;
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

  const effectiveOriginalPrice = originalPrice ?? currentPrice;
  const delta = computePriceDelta(currentPrice, previousPrice);
  const originalDelta = computePriceDelta(currentPrice, effectiveOriginalPrice);

  const strikePrice =
    effectiveOriginalPrice > currentPrice
      ? effectiveOriginalPrice
      : previousPrice !== null && previousPrice !== currentPrice
        ? previousPrice
        : null;

  const displayedDelta = delta.direction === "down" ? delta : originalDelta;

  const lastChecked = product.last_successful_check_at
    ? new Date(product.last_successful_check_at).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const handleRetry = async () => {
    if (retrying) return;

    setRetrying(true);
    try {
      const result = await retryProductCheck(product.id);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.message ?? "Price check requested.");
      }
    } catch {
      toast.error("Unable to check this product right now.");
    } finally {
      setRetrying(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;

    setDeleting(true);
    try {
      const result = await deleteProduct(product.id);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Product removed.");
        setConfirmOpen(false);
      }
    } catch {
      toast.error("Unable to remove this product right now.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_45px_-30px_rgba(16,185,129,0.25)] ${
        selected
          ? "border-emerald-500/45 ring-1 ring-emerald-500/20"
          : "border-border hover:border-emerald-500/25"
      }`}
    >
      <div className="p-4 sm:p-5">
        {/* Top metadata */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {selectable && (
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggleSelect?.(product.id)}
                aria-label={`Select ${product.name}`}
                className="h-4 w-4 shrink-0 rounded border-border bg-secondary accent-emerald-500"
              />
            )}
            <span className="truncate font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              {product.domain}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              title={
                product.alerts_enabled
                  ? "Price alerts enabled"
                  : "Price alerts disabled"
              }
              aria-label={
                product.alerts_enabled
                  ? "Price alerts enabled"
                  : "Price alerts disabled"
              }
              className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                product.alerts_enabled
                  ? "border-emerald-500/15 bg-emerald-500/[0.06] text-emerald-400"
                  : "border-border bg-secondary/60 text-muted-foreground"
              }`}
            >
              {product.alerts_enabled ? (
                <Bell className="h-3.5 w-3.5" />
              ) : (
                <BellOff className="h-3.5 w-3.5" />
              )}
            </span>
            {getStatusBadge(product.tracking_status)}
          </div>
        </div>

        {/* Product identity and price */}
        <Link
          href={`/dashboard/products/${product.id}`}
          className="mt-5 flex min-w-0 gap-4"
        >
          <div className="relative flex h-[92px] w-[92px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/45 p-2 transition-colors duration-300 group-hover:border-emerald-500/20">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                width={92}
                height={92}
                className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <Package className="h-8 w-8 text-muted-foreground/60" />
            )}
          </div>

          <div className="min-w-0 flex-1 py-0.5">
            <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-foreground transition-colors group-hover:text-emerald-400">
              {product.name}
            </h3>

            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
              <span className="font-mono text-[25px] font-semibold leading-none tracking-[-0.055em] tabular-nums text-foreground">
                {formatPrice(currentPrice, product.currency)}
              </span>

              {strikePrice !== null && (
                <span
                  title={
                    originalPrice !== null && originalPrice > currentPrice
                      ? "Original / MRP price"
                      : "Previous recorded price"
                  }
                  className="font-mono text-[10px] text-muted-foreground line-through tabular-nums"
                >
                  {formatPrice(strikePrice, product.currency)}
                </span>
              )}
            </div>

            {displayedDelta.direction === "down" && (
              <span className="mt-2 inline-flex items-center gap-1 rounded-md border border-emerald-500/15 bg-emerald-500/[0.07] px-2 py-1 font-mono text-[9px] font-medium text-emerald-400 tabular-nums">
                <ArrowDownRight className="h-3 w-3" />
                {displayedDelta.percentChange}% below reference
              </span>
            )}

            {delta.direction === "up" && (
              <span className="mt-2 inline-flex items-center gap-1 rounded-md border border-rose-500/15 bg-rose-500/[0.07] px-2 py-1 font-mono text-[9px] font-medium text-rose-400 tabular-nums">
                <TrendingUp className="h-3 w-3" />+{delta.percentChange}% since
                previous check
              </span>
            )}
          </div>
        </Link>

        {/* Recorded price context */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-border/80 bg-secondary/25 px-3 py-2.5">
            <p className="font-mono text-[8px] tracking-[0.12em] text-muted-foreground">
              RECORDED LOW
            </p>
            <p className="mt-1.5 truncate font-mono text-xs font-semibold tabular-nums text-foreground">
              {formatPrice(lowestPrice, product.currency)}
            </p>
          </div>

          <div className="rounded-xl border border-border/80 bg-secondary/25 px-3 py-2.5">
            <p className="font-mono text-[8px] tracking-[0.12em] text-muted-foreground">
              ORIGINAL PRICE
            </p>
            <p className="mt-1.5 truncate font-mono text-xs font-semibold tabular-nums text-foreground">
              {formatPrice(effectiveOriginalPrice, product.currency)}
            </p>
          </div>

          <div className="col-span-2 flex items-center gap-2 rounded-xl border border-border/80 bg-secondary/25 px-3 py-2.5 sm:col-span-1">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
              <RefreshCw className="h-3 w-3" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[8px] tracking-[0.12em] text-muted-foreground">
                LAST SUCCESSFUL CHECK
              </p>
              <p className="mt-1 truncate text-[10px] font-medium text-foreground">
                {lastChecked ?? "Pending first check"}
              </p>
            </div>
          </div>
        </div>

        {/* Error state */}
        {product.last_error && product.tracking_status === "error" && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/15 bg-rose-500/[0.05] px-3 py-2.5">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            <p className="line-clamp-2 text-[10px] leading-5 text-rose-300/90">
              {product.last_error}
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      <footer className="flex items-center justify-between gap-2 border-t border-border bg-secondary/[0.16] px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            asChild
            size="sm"
            className="h-8 rounded-lg bg-emerald-500 px-3 text-[11px] font-semibold text-emerald-950 hover:bg-emerald-400"
          >
            <Link href={`/dashboard/products/${product.id}`}>
              View product
              <ArrowRight className="ml-1.5 h-3 w-3" />
            </Link>
          </Button>

          <Button
            size="sm"
            variant="ghost"
            disabled={retrying}
            onClick={handleRetry}
            className="h-8 rounded-lg px-2.5 text-[11px] text-muted-foreground hover:text-foreground"
            title="Check price now"
          >
            {retrying ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            )}
            Check now
          </Button>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            asChild
            size="icon"
            variant="ghost"
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
            title="Open retailer page"
          >
            <a
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open retailer page"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Button>

          <Button
            size="icon"
            variant="ghost"
            onClick={() => setConfirmOpen(true)}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-rose-500/[0.08] hover:text-rose-400"
            title="Remove product"
            aria-label={`Remove ${product.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </footer>

      {/* Delete confirmation */}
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
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remove product
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}
