
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  ChevronDown,
  Clock3,
  Target,
  TrendingDown,
} from "lucide-react";

import { PriceHistoryChart } from "@/components/dashboard/PriceHistoryChart";
import { formatPrice } from "@/lib/utils/price";
import type { PriceHistoryPoint, Product } from "@/lib/types";

interface OverviewPriceChartProps {
  products: Product[];
  history: PriceHistoryPoint[];
}

export function OverviewPriceChart({
  products,
  history,
}: OverviewPriceChartProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState("");

  // Prefer a product with sufficient historical records.
  const defaultProductId = useMemo(() => {
    if (products.length === 0) return "";

    const counts = new Map<string, number>();

    for (const point of history) {
      counts.set(
        point.product_id,
        (counts.get(point.product_id) ?? 0) + 1
      );
    }

    const richest = products.find(
      (product) => (counts.get(product.id) ?? 0) > 1
    );

    return richest?.id ?? products[0].id;
  }, [products, history]);

  // Keep selection valid if products change.
  const activeId = products.some((product) => product.id === selectedId)
    ? selectedId
    : defaultProductId;

  const activeProduct =
    products.find((product) => product.id === activeId) ?? null;

  const productHistory = useMemo(
    () =>
      activeProduct
        ? history.filter((point) => point.product_id === activeProduct.id)
        : [],
    [activeProduct, history]
  );

  if (!activeProduct) return null;

  const currentPrice = Number(activeProduct.current_price);
  const targetPrice = activeProduct.target_price;
  const hasTarget =
    targetPrice !== null &&
    targetPrice !== undefined &&
    Number.isFinite(Number(targetPrice));

  const targetReached =
    hasTarget && currentPrice <= Number(targetPrice);

  const reveal = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: {
          duration: 0.55,
          ease: [0.16, 1, 0.3, 1] as const,
        },
      };

  return (
    <motion.section
      {...reveal}
      className="relative isolate overflow-hidden"
    >
      {/* Subtle ambient accent */}
      <div className="pointer-events-none absolute -right-24 -top-28 -z-10 h-64 w-64 rounded-full bg-emerald-500/[0.055] blur-[90px]" />

      {/* --------------------------------
          CHART HEADER
      -------------------------------- */}

      <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-start">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/[0.08]">
              <BarChart3 className="h-4 w-4 text-emerald-400" />
            </div>

            <span className="font-mono text-[9px] font-medium tracking-[0.17em] text-emerald-400">
              PRICE INTELLIGENCE / 01
            </span>
          </div>

          <h2 className="mt-4 text-xl font-semibold tracking-[-0.035em] text-foreground sm:text-2xl">
            Price history
          </h2>

          <p className="mt-1.5 max-w-md text-xs leading-6 text-muted-foreground">
            Understand how your tracked product&apos;s price has changed over time.
          </p>
        </div>

        {/* Product selector */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="min-w-0 sm:w-[240px]">
            <label
              htmlFor="overview-product-select"
              className="mb-2 block font-mono text-[9px] tracking-[0.13em] text-muted-foreground"
            >
              SELECT PRODUCT
            </label>

            <div className="relative">
              <select
                id="overview-product-select"
                value={activeProduct.id}
                onChange={(event) => setSelectedId(event.target.value)}
                className="h-10 w-full appearance-none truncate border border-border bg-secondary/50 pl-3 pr-9 text-xs font-medium text-foreground outline-none transition-colors hover:border-emerald-500/30 focus-visible:border-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-400/20"
              >
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>

              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <Link
            href="/dashboard/history"
            className="inline-flex h-10 items-center justify-center gap-2 border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-emerald-500/30 hover:text-emerald-400"
          >
            Full ledger
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* --------------------------------
          SELECTED PRODUCT SUMMARY
      -------------------------------- */}

      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {/* Current price */}
        <div className="relative overflow-hidden border border-emerald-500/15 bg-emerald-500/[0.045] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] tracking-[0.13em] text-muted-foreground">
              CURRENT PRICE
            </span>

            <TrendingDown className="h-3.5 w-3.5 text-emerald-400" />
          </div>

          <p className="mt-3 truncate font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {formatPrice(currentPrice, activeProduct.currency)}
          </p>

          <p className="mt-1 text-[10px] text-muted-foreground">
            Latest recorded price
          </p>
        </div>

        {/* Target price */}
        <div className="border border-border bg-secondary/25 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] tracking-[0.13em] text-muted-foreground">
              TARGET PRICE
            </span>

            <Target className="h-3.5 w-3.5 text-amber-400" />
          </div>

          <p className="mt-3 truncate font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {hasTarget
              ? formatPrice(Number(targetPrice), activeProduct.currency)
              : "Not set"}
          </p>

          <p className="mt-1 text-[10px] text-muted-foreground">
            {targetReached
              ? "Configured target reached"
              : hasTarget
                ? "Your buying threshold"
                : "Set a target to track"}
          </p>
        </div>

        {/* History records */}
        <div className="border border-border bg-secondary/25 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] tracking-[0.13em] text-muted-foreground">
              PRICE RECORDS
            </span>

            <Clock3 className="h-3.5 w-3.5 text-muted-foreground" />
          </div>

          <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {productHistory.length.toString().padStart(2, "0")}
          </p>

          <p className="mt-1 text-[10px] text-muted-foreground">
            Recorded historical ticks
          </p>
        </div>
      </div>

      {/* --------------------------------
          CHART WORKSPACE
      -------------------------------- */}

      <div className="mt-5 border border-border bg-card/50 p-3 sm:p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {activeProduct.name}
            </p>

            <p className="mt-1 text-[10px] text-muted-foreground">
              {activeProduct.domain} ·{" "}
              {productHistory.length}{" "}
              {productHistory.length === 1 ? "record" : "records"}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                targetReached
                  ? "bg-emerald-400"
                  : "bg-emerald-400/70"
              }`}
            />

            <span className="text-[9px] font-medium text-muted-foreground">
              {targetReached
                ? "TARGET REACHED"
                : "HISTORICAL DATA"}
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <PriceHistoryChart
            history={productHistory}
            currency={activeProduct.currency}
            targetPrice={activeProduct.target_price}
            height={270}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />

            <span className="text-[10px] text-muted-foreground">
              Price changes recorded from actual checks
            </span>
          </div>

          <Link
            href={`/dashboard/products/${activeProduct.id}`}
            className="group inline-flex items-center gap-1.5 text-[10px] font-medium text-foreground transition-colors hover:text-emerald-400"
          >
            Product details

            <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.section>
  );
}
