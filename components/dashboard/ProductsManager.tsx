"use client";

import { useMemo, useState } from "react";
import { Bell, BellOff, Loader2, Search, Trash2 } from "lucide-react";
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
          a.previous_price !== null ? Number(a.previous_price) : null
        ).percentChange;
        const dB = computePriceDelta(
          Number(b.current_price),
          b.previous_price !== null ? Number(b.previous_price) : null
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
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            My Products
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {products.length} tracked{" "}
            {products.length === 1 ? "product" : "products"} in your catalog
          </p>
        </div>
        <AddProductDialog />
      </div>

      {/* Search & Filter Controls */}
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product title or retailer..."
            className="pl-9"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by tracking status"
          className="h-9 rounded-md border border-border bg-secondary px-3 text-sm text-foreground md:col-span-2"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="error">Check Failed</option>
          <option value="unavailable">Out of Stock</option>
        </select>

        <select
          value={movementFilter}
          onChange={(e) => setMovementFilter(e.target.value)}
          aria-label="Filter by price movement"
          className="h-9 rounded-md border border-border bg-secondary px-3 text-sm text-foreground md:col-span-3"
        >
          <option value="all">All Price Movements</option>
          <option value="dropped">Recent Price Drops</option>
          <option value="target_hit">Target Price Reached</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort products"
          className="h-9 rounded-md border border-border bg-secondary px-3 text-sm text-foreground md:col-span-2"
        >
          <option value="newest">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="drop_pct">Biggest Drop %</option>
        </select>
      </div>

      {/* Bulk Action Bar */}
      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/35 px-4 py-2.5 text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-muted-foreground">
            <input
              type="checkbox"
              checked={
                selectedIds.size > 0 && selectedIds.size === filtered.length
              }
              onChange={toggleSelectAll}
              className="h-4 w-4 rounded border-border bg-secondary accent-emerald-500"
            />
            <span>
              {selectedIds.size > 0
                ? `${selectedIds.size} selected`
                : `Select all (${filtered.length})`}
            </span>
          </label>

          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={bulkBusy}
                onClick={() => handleBulkAlerts(true)}
                className="h-7 text-xs"
              >
                <Bell className="mr-1 h-3 w-3" />
                Enable Alerts
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={bulkBusy}
                onClick={() => handleBulkAlerts(false)}
                className="h-7 text-xs"
              >
                <BellOff className="mr-1 h-3 w-3" />
                Pause Alerts
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={bulkBusy}
                onClick={() => setBulkDeleteOpen(true)}
                className="h-7 text-xs"
              >
                <Trash2 className="mr-1 h-3 w-3" />
                Delete
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center">
          <p className="text-sm font-medium text-foreground">
            No products match your current filters.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Clear filters or add a new product URL to start monitoring.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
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

      {/* Bulk Delete Confirmation Modal */}
      <Dialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <DialogContent className="border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Remove {selectedIds.size}{" "}
              {selectedIds.size === 1 ? "product" : "products"}?
            </DialogTitle>
            <DialogDescription>
              This will permanently remove the selected products and their
              recorded price history.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex justify-end gap-2">
            <Button
              variant="ghost"
              disabled={bulkBusy}
              onClick={() => setBulkDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={bulkBusy}
              onClick={handleBulkDelete}
            >
              {bulkBusy ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Removing...
                </>
              ) : (
                "Remove Selected"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
