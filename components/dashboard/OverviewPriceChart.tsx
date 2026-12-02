"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PriceHistoryChart } from "@/components/dashboard/PriceHistoryChart";
import type { PriceHistoryPoint, Product } from "@/lib/types";

interface OverviewPriceChartProps {
  products: Product[];
  history: PriceHistoryPoint[];
}

export function OverviewPriceChart({
  products,
  history,
}: OverviewPriceChartProps) {
  const defaultProductId = useMemo(() => {
    if (products.length === 0) return "";
    // Prefer a product that has at least 2 history points
    const counts = new Map<string, number>();
    for (const h of history) {
      counts.set(h.product_id, (counts.get(h.product_id) ?? 0) + 1);
    }
    const richest = products.find((p) => (counts.get(p.id) ?? 0) > 1);
    return richest?.id ?? products[0].id;
  }, [products, history]);

  const [selectedId, setSelectedId] = useState(defaultProductId);

  const activeProduct =
    products.find((p) => p.id === selectedId) ?? products[0] ?? null;

  const productHistory = useMemo(
    () =>
      activeProduct
        ? history.filter((h) => h.product_id === activeProduct.id)
        : [],
    [activeProduct, history]
  );

  if (!activeProduct) {
    return null;
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Recorded Price Movement
          </h2>
          <p className="text-xs text-muted-foreground">
            {productHistory.length} verified{" "}
            {productHistory.length === 1 ? "tick" : "ticks"} for{" "}
            <Link
              href={`/dashboard/products/${activeProduct.id}`}
              className="text-foreground underline-offset-2 hover:underline"
            >
              {activeProduct.name}
            </Link>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={activeProduct.id}
            onChange={(e) => setSelectedId(e.target.value)}
            aria-label="Select product for price chart"
            className="h-8 max-w-[220px] truncate rounded-md border border-border bg-secondary px-2.5 text-xs text-foreground"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <Link
            href="/dashboard/history"
            className="shrink-0 text-xs font-medium text-emerald-400 hover:underline"
          >
            Full ledger
          </Link>
        </div>
      </div>

      <PriceHistoryChart
        history={productHistory}
        currency={activeProduct.currency}
        targetPrice={activeProduct.target_price}
        height={250}
      />
    </div>
  );
}
