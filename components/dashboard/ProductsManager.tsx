"use client";

import { useMemo, useState } from "react";
import { Bell, BellOff, Loader2, Package, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { bulkDeleteProducts, bulkToggleAlerts } from "@/app/actions";
import { AddProductDialog } from "@/components/dashboard/AddProductDialog";
import { ProductCard } from "@/components/dashboard/ProductCard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { computePriceDelta } from "@/lib/utils/price";
import type { Product } from "@/lib/types";

interface ProductsManagerProps {
  products: Product[];
}

export function ProductsManager({ products }: ProductsManagerProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [movementFilter, setMovementFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = products.filter((p) => {
      if (q) {
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesDomain = p.domain.toLowerCase().includes(q);
        if (!matchesName && !matchesDomain) return false;
      }

      if (statusFilter !== "all" && p.tracking_status !== statusFilter) {
        return false;
      }

      if (movementFilter === "dropped") {
        if (
          p.previous_price === null ||
          Number(p.current_price) >= Number(p.previous_price)
        ) {
          return false;
        }
      } else if (movementFilter === "target_hit") {
        if (
          p.target_price === null ||
          Number(p.current_price) > Number(p.target_price)
        ) {
          return false;
        }
      }

      return true;
    });

    list.sort((a, b) => {
      if (sortBy === "price_asc") {
        return Number(a.current_price) - Number(b.current_price);
      }
      if (sortBy === "price_desc") {
        return Number(b.current_price) - Number(a.current_price);
      }
      if (sortBy === "drop_pct") {
        const dA = computePriceDelta(
          Number(a.current_price),
          a.previous_price !== null ? Number(a.previous_price) : null,
        ).percentChange;
        const dB = computePriceDelta(
          Number(b.current_price),
          b.previous_price !== null ? Number(b.previous_price) : null,
        ).percentChange;
        return dA - dB;
      }
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });

    return list;
  }, [products, search, statusFilter, movementFilter, sortBy]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length && filtered.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((p) => p.id)));
    }
  };

  const handleBulkAlerts = async (enabled: boolean) => {
    setBulkBusy(true);
    const res = await bulkToggleAlerts(Array.from(selectedIds), enabled);
    if (res.error) toast.error(res.error);
    else {
      toast.success(res.message ?? "Updated alerts.");
      setSelectedIds(new Set());
    }
    setBulkBusy(false);
  };

  const handleBulkDelete = async () => {
    setBulkBusy(true);
    const res = await bulkDeleteProducts(Array.from(selectedIds));
    if (res.error) toast.error(res.error);
    else {
      toast.success(res.message ?? "Deleted selected products.");
      setSelectedIds(new Set());
      setBulkDeleteOpen(false);
    }
    setBulkBusy(false);
  };

  return (
    <div className="space-y-8">
      {/* ==========================================
        01 — PAGE HEADER
    ========================================== */}

      <header className="relative overflow-hidden border-b border-border pb-7">
        <div className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full bg-emerald-500/[0.045] blur-[90px]" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="h-px w-7 bg-emerald-400" />
              <span className="font-mono text-[10px] tracking-[0.18em] text-emerald-400">
                YOUR CATALOG / 01
              </span>
            </div>

            <h1 className="font-display text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
              My products<span className="text-emerald-400">.</span>
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Your entire price watchlist, organized in one place. Monitor
              products and stay ahead of every price movement.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2 pr-3 text-[10px] text-muted-foreground sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {products.length} products tracked
            </div>

            <AddProductDialog />
          </div>
        </div>

        {/* Operational summary */}
        <div className="mt-7 grid grid-cols-3 divide-x divide-border overflow-hidden rounded-xl border border-border bg-card/50">
          <div className="px-3 py-3.5 sm:px-5">
            <p className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground">
              TOTAL TRACKED
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {products.length.toString().padStart(2, "0")}
            </p>
          </div>

          <div className="px-3 py-3.5 sm:px-5">
            <p className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground">
              ACTIVE
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-emerald-400 tabular-nums">
              {products
                .filter((p) => p.tracking_status === "active")
                .length.toString()
                .padStart(2, "0")}
            </p>
          </div>

          <div className="px-3 py-3.5 sm:px-5">
            <p className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground">
              NEEDS ATTENTION
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {products
                .filter((p) => p.tracking_status === "error")
                .length.toString()
                .padStart(2, "0")}
            </p>
          </div>
        </div>
      </header>

      {/* ==========================================
        02 — SEARCH & FILTER WORKSPACE
    ========================================== */}

      <section className="relative overflow-hidden rounded-2xl border border-border bg-card/50 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Find your products
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Search, filter and organize your watchlist.
            </p>
          </div>

          <span className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground/60">
            FILTER & SORT
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-5">
            <label
              htmlFor="product-search"
              className="mb-2 block font-mono text-[9px] tracking-[0.12em] text-muted-foreground"
            >
              SEARCH CATALOG
            </label>

            <Search className="pointer-events-none absolute left-3 top-[33px] h-4 w-4 text-muted-foreground/60" />

            <Input
              id="product-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Product name or retailer..."
              className="h-10 border-border bg-secondary/40 pl-9 text-xs placeholder:text-muted-foreground/50 focus-visible:border-emerald-400/50 focus-visible:ring-emerald-400/15"
            />
          </div>

          {/* Status */}
          <div className="md:col-span-2">
            <label
              htmlFor="status-filter"
              className="mb-2 block font-mono text-[9px] tracking-[0.12em] text-muted-foreground"
            >
              STATUS
            </label>
            <div className="relative">
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-secondary/40 pl-3 pr-9 text-xs text-foreground outline-none transition-colors focus:border-emerald-400/50"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="error">Check Failed</option>
                <option value="unavailable">Out of Stock</option>
              </select>
              <svg
                className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </div>

          {/* Price movement */}
          <div className="md:col-span-3">
            <label
              htmlFor="movement-filter"
              className="mb-2 block font-mono text-[9px] tracking-[0.12em] text-muted-foreground"
            >
              PRICE MOVEMENT
            </label>

            <div className="relative">
              <select
                id="movement-filter"
                value={movementFilter}
                onChange={(e) => setMovementFilter(e.target.value)}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-secondary/40 px-3 text-xs text-foreground outline-none transition-colors focus:border-emerald-400/50"
              >
                <option value="all">All movements</option>
                <option value="dropped">Recent price drops</option>
                <option value="target_hit">Target reached</option>
              </select>
              <svg
                className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </div>

          {/* Sorting */}
          <div className="md:col-span-2">
            <label
              htmlFor="product-sort"
              className="mb-2 block font-mono text-[9px] tracking-[0.12em] text-muted-foreground"
            >
              SORT BY
            </label>

            <div className="relative">
              <select
                id="product-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-secondary/40 px-3 text-xs text-foreground outline-none transition-colors focus:border-emerald-400/50"
              >
                <option value="newest">Newest first</option>
                <option value="price_asc">Price: Low to high</option>
                <option value="price_desc">Price: High to low</option>
                <option value="drop_pct">Biggest drop %</option>
              </select>

              <svg
                className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </div>
        </div>

        {/* Active filters */}
        {(search || statusFilter !== "all" || movementFilter !== "all") && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
            <span className="mr-1 font-mono text-[9px] tracking-wider text-muted-foreground">
              ACTIVE FILTERS
            </span>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="rounded-md border border-border bg-secondary/60 px-2.5 py-1 text-[10px] text-foreground hover:border-emerald-400/30"
              >
                Search: {search} ×
              </button>
            )}

            {statusFilter !== "all" && (
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className="rounded-md border border-border bg-secondary/60 px-2.5 py-1 text-[10px] text-foreground hover:border-emerald-400/30"
              >
                Status: {statusFilter} ×
              </button>
            )}

            {movementFilter !== "all" && (
              <button
                type="button"
                onClick={() => setMovementFilter("all")}
                className="rounded-md border border-border bg-secondary/60 px-2.5 py-1 text-[10px] text-foreground hover:border-emerald-400/30"
              >
                Movement: {movementFilter.replace("_", " ")} ×
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setMovementFilter("all");
              }}
              className="ml-auto text-[10px] font-medium text-emerald-400 hover:text-emerald-300"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      {/* ==========================================
        03 — SELECTION & BULK ACTIONS
    ========================================== */}

      {filtered.length > 0 && (
        <section className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-secondary/[0.16] px-4 py-3 sm:flex-row sm:items-center">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={
                filtered.length > 0 &&
                filtered.every((product) => selectedIds.has(product.id))
              }
              onChange={toggleSelectAll}
              aria-label="Select all filtered products"
              className="h-4 w-4 cursor-pointer rounded border-border bg-secondary accent-emerald-500"
            />

            <span className="text-xs font-medium text-foreground">
              {selectedIds.size > 0
                ? `${selectedIds.size} selected`
                : `Select all ${filtered.length} products`}
            </span>

            <span className="hidden text-[10px] text-muted-foreground sm:inline">
              · {filtered.length} results
            </span>
          </label>

          {selectedIds.size > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={bulkBusy}
                onClick={() => handleBulkAlerts(true)}
                className="h-8 border border-border bg-card text-[10px] hover:border-emerald-400/30 hover:text-emerald-400"
              >
                <Bell className="mr-1.5 h-3.5 w-3.5" />
                Enable alerts
              </Button>

              <Button
                size="sm"
                variant="secondary"
                disabled={bulkBusy}
                onClick={() => handleBulkAlerts(false)}
                className="h-8 border border-border bg-card text-[10px]"
              >
                <BellOff className="mr-1.5 h-3.5 w-3.5" />
                Pause alerts
              </Button>

              <Button
                size="sm"
                variant="destructive"
                disabled={bulkBusy}
                onClick={() => setBulkDeleteOpen(true)}
                className="h-8 text-[10px]"
              >
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                Delete selected
              </Button>
            </div>
          ) : (
            <span className="text-[10px] text-muted-foreground">
              Select products to manage alerts or remove them in bulk.
            </span>
          )}
        </section>
      )}

      {/* ==========================================
        04 — PRODUCT CATALOG
    ========================================== */}

      <section className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Your watchlist
              </h2>

              <span className="rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-[9px] text-muted-foreground">
                {filtered.length.toString().padStart(2, "0")}
              </span>
            </div>

            <p className="mt-1 text-[11px] text-muted-foreground">
              {filtered.length === products.length
                ? "All tracked products"
                : `Showing ${filtered.length} of ${products.length} products`}
            </p>
          </div>

          <span className="font-mono text-[9px] tracking-wider text-muted-foreground/50">
            PRODUCT / PRICE / STATUS
          </span>
        </div>

        {/* First-time empty state */}
        {products.length === 0 ? (
          <div className="relative isolate overflow-hidden rounded-2xl border border-dashed border-border bg-card/60 px-5 py-16 text-center sm:px-10">
            <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-56 w-56 -translate-x-1/2 rounded-full bg-emerald-500/[0.07] blur-[90px]" />

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400">
              <Package className="h-6 w-6" />
            </div>

            <p className="mt-6 font-mono text-[9px] tracking-[0.18em] text-emerald-400">
              YOUR PRICE JOURNEY STARTS HERE
            </p>

            <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
              Nothing on your watchlist. Yet.
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
              Add your first product URL. PriceDrop will capture its pricing,
              build historical records and help you track the right moment to
              buy.
            </p>

            <div className="mt-7">
              <AddProductDialog triggerLabel="Track your first product" />
            </div>

            <p className="mt-4 font-mono text-[9px] text-muted-foreground/50">
              PASTE A URL · SET A TARGET · TRACK THE DROP
            </p>
          </div>
        ) : filtered.length === 0 ? (
          /* No filter matches */
          <div className="rounded-2xl border border-dashed border-border bg-card/50 px-5 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-secondary text-muted-foreground">
              <Search className="h-5 w-5" />
            </div>

            <h3 className="mt-4 text-base font-semibold text-foreground">
              No matching products.
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Your catalog is intact. Try adjusting your search or filters.
            </p>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setMovementFilter("all");
                setSortBy("newest");
              }}
              className="mt-5 border-border text-xs"
            >
              Clear all filters
            </Button>
          </div>
        ) : (
          /* Product cards */
          <div className="grid gap-4 md:grid-cols-2 xl:gap-5">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                selectable
                selected={selectedIds.has(product.id)}
                onToggleSelect={toggleSelect}
              />
            ))}
          </div>
        )}
      </section>

      {/* ==========================================
        05 — BULK DELETE CONFIRMATION
    ========================================== */}

      <Dialog
        open={bulkDeleteOpen}
        onOpenChange={(open) => {
          if (!bulkBusy) setBulkDeleteOpen(open);
        }}
      >
        <DialogContent className="rounded-2xl border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Remove selected products?
            </DialogTitle>

            <DialogDescription className="text-sm leading-6">
              You&apos;re about to permanently remove {selectedIds.size}{" "}
              {selectedIds.size === 1 ? "product" : "products"} and their
              recorded price history. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={bulkBusy}
              onClick={() => setBulkDeleteOpen(false)}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              size="sm"
              disabled={bulkBusy}
              onClick={handleBulkDelete}
            >
              {bulkBusy ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Removing...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  Remove selected
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
