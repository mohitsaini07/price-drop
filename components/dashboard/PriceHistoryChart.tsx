
"use client";

import { useId, useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Clock3,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatPrice } from "@/lib/utils/price";
import type { PriceHistoryPoint } from "@/lib/types";

interface PriceHistoryChartProps {
  history: PriceHistoryPoint[];
  currency: string;
  targetPrice?: number | null;
  height?: number;
}

interface ChartPoint {
  timestamp: number;
  date: string;
  fullDate: string;
  price: number;
  previousPrice: number | null;
  change: number | null;
  changePercent: number | null;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: ChartPoint }>;
  currency: string;
}

function formatAxisDate(timestamp: number, totalPoints: number) {
  const date = new Date(timestamp);

  if (totalPoints <= 1) {
    return date.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
    });
  }

  const range =
    date.getTime() - 0;

  return new Date(range).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
  });
}

function CustomTooltip({
  active,
  payload,
  currency,
}: CustomTooltipProps) {
  if (!active || !payload?.length || !payload[0]?.payload) {
    return null;
  }

  const point = payload[0].payload;

  const isDown = point.change !== null && point.change < 0;
  const isUp = point.change !== null && point.change > 0;

  return (
    <div className="min-w-[210px] overflow-hidden border border-white/10 bg-[#101713]/95 shadow-[0_16px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl">
      {/* Tooltip header */}
      <div className="flex items-center justify-between border-b border-white/[0.07] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
          <span className="font-mono text-[9px] tracking-[0.14em] text-emerald-300">
            VERIFIED PRICE
          </span>
        </div>

        <Activity className="h-3.5 w-3.5 text-white/30" />
      </div>

      {/* Main price */}
      <div className="px-3.5 pb-3 pt-3">
        <p className="font-mono text-[26px] font-semibold tracking-tight text-white tabular-nums">
          {formatPrice(point.price, currency)}
        </p>

        {point.change !== null && (
          <div className="mt-1.5 flex items-center gap-1.5">
            {isDown ? (
              <ArrowDownRight className="h-3.5 w-3.5 text-emerald-400" />
            ) : isUp ? (
              <ArrowUpRight className="h-3.5 w-3.5 text-rose-400" />
            ) : (
              <span className="h-1 w-1 rounded-full bg-muted-foreground" />
            )}

            <span
              className={`font-mono text-[11px] font-medium tabular-nums ${
                isDown
                  ? "text-emerald-400"
                  : isUp
                    ? "text-rose-400"
                    : "text-muted-foreground"
              }`}
            >
              {isDown ? "" : isUp ? "+" : ""}
              {point.changePercent?.toFixed(2)}%
            </span>

            <span className="text-[10px] text-white/40">
              vs previous check
            </span>
          </div>
        )}
      </div>

      {/* Timestamp */}
      <div className="flex items-center gap-2 border-t border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5">
        <Clock3 className="h-3 w-3 text-white/35" />

        <span className="text-[10px] text-white/55">
          {point.fullDate}
        </span>
      </div>
    </div>
  );
}

export function PriceHistoryChart({
  history,
  currency,
  targetPrice,
  height = 300,
}: PriceHistoryChartProps) {
  const prefersReducedMotion = useReducedMotion();

  // Unique gradient IDs prevent collisions when multiple charts render.
  const gradientId = `price-gradient-${useId().replace(/:/g, "")}`;

  // Prepare chronological, verified price records.
  const data = useMemo<ChartPoint[]>(() => {
    return [...(history ?? [])]
      .filter((point) => {
        const price = Number(point.price);
        const timestamp = new Date(point.checked_at).getTime();

        return (
          Number.isFinite(price) &&
          price > 0 &&
          Number.isFinite(timestamp)
        );
      })
      .sort(
        (a, b) =>
          new Date(a.checked_at).getTime() -
          new Date(b.checked_at).getTime()
      )
      .map((point, index, records) => {
        const price = Number(point.price);

        const previousPrice =
          index > 0 ? Number(records[index - 1].price) : null;

        const change =
          previousPrice !== null
            ? price - previousPrice
            : null;

        const changePercent =
          previousPrice !== null && previousPrice !== 0
            ? (change! / previousPrice) * 100
            : null;

        const timestamp = new Date(point.checked_at).getTime();

        return {
          timestamp,
          date: formatAxisDate(timestamp, records.length),
          fullDate: new Date(point.checked_at).toLocaleString(
            "en-IN",
            {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }
          ),
          price,
          previousPrice,
          change,
          changePercent,
        };
      });
  }, [history]);

  // Historical statistics.
  const stats = useMemo(() => {
    if (!data.length) return null;

    let highest = data[0];
    let lowest = data[0];

    for (const point of data) {
      if (point.price > highest.price) highest = point;
      if (point.price < lowest.price) lowest = point;
    }

    const first = data[0];
    const latest = data[data.length - 1];

    const overallChange = latest.price - first.price;

    const overallChangePercent =
      first.price !== 0
        ? (overallChange / first.price) * 100
        : 0;

    return {
      highest,
      lowest,
      first,
      latest,
      overallChange,
      overallChangePercent,
    };
  }, [data]);

  // Dynamic Y-axis domain with breathing room.
  const domain = useMemo(() => {
    if (!data.length) return [0, 100];

    let min = data[0].price;
    let max = data[0].price;

    for (const point of data) {
      min = Math.min(min, point.price);
      max = Math.max(max, point.price);
    }

    const range = max - min;
    const padding = range > 0 ? range * 0.18 : max * 0.04 || 1;

    return [
      Math.max(0, min - padding),
      max + padding,
    ];
  }, [data]);

  // Empty state
  if (!data.length || !stats) {
    return (
      <div
        className="relative flex flex-col items-center justify-center overflow-hidden border border-dashed border-border bg-secondary/[0.12] px-5 text-center"
        style={{ height: Math.min(height, 320) }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.07),transparent_65%)]" />

        <div className="relative flex h-12 w-12 items-center justify-center border border-emerald-500/20 bg-emerald-500/[0.07]">
          <Activity className="h-5 w-5 text-emerald-400" />
        </div>

        <h3 className="relative mt-4 text-sm font-semibold text-foreground">
          Your price history starts here.
        </h3>

        <p className="relative mt-2 max-w-[280px] text-xs leading-6 text-muted-foreground">
          Once the first scheduled or manual price check completes,
          verified records will appear here.
        </p>

        <span className="relative mt-4 font-mono text-[9px] tracking-[0.15em] text-emerald-400/70">
          WAITING FOR FIRST PRICE RECORD
        </span>
      </div>
    );
  }

  const latest = stats.latest;

  const overallIsDown = stats.overallChange < 0;
  const overallIsUp = stats.overallChange > 0;

  return (
    <div className="w-full min-w-0">

      {/* --------------------------------
          CHART PERFORMANCE SUMMARY
      -------------------------------- */}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

        {/* Overall movement */}
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-8 w-8 items-center justify-center border ${
              overallIsDown
                ? "border-emerald-500/20 bg-emerald-500/[0.08]"
                : overallIsUp
                  ? "border-rose-500/20 bg-rose-500/[0.08]"
                  : "border-border bg-secondary"
            }`}
          >
            {overallIsDown ? (
              <TrendingDown className="h-4 w-4 text-emerald-400" />
            ) : overallIsUp ? (
              <TrendingUp className="h-4 w-4 text-rose-400" />
            ) : (
              <Activity className="h-4 w-4 text-muted-foreground" />
            )}
          </div>

          <div>
            <p className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground">
              OVERALL PRICE MOVEMENT
            </p>

            <p
              className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${
                overallIsDown
                  ? "text-emerald-400"
                  : overallIsUp
                    ? "text-rose-400"
                    : "text-muted-foreground"
              }`}
            >
              {overallIsUp ? "+" : ""}
              {stats.overallChangePercent.toFixed(2)}%
              <span className="ml-1.5 font-sans font-normal text-muted-foreground">
                since first record
              </span>
            </p>
          </div>
        </div>

        {/* Latest record */}
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-30" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>

          <span className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground">
            LATEST VERIFIED RECORD
          </span>
        </div>
      </div>

      {/* --------------------------------
          PRICE CHART
      -------------------------------- */}

      <div className="relative w-full overflow-hidden">

        <ResponsiveContainer width="100%" height={height}>
          <AreaChart
            data={data}
            margin={{
              top: 14,
              right: 12,
              left: 4,
              bottom: 2,
            }}
          >
            <defs>
              {/* Emerald area gradient */}
              <linearGradient
                id={gradientId}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#34d399"
                  stopOpacity={0.24}
                />

                <stop
                  offset="55%"
                  stopColor="#10b981"
                  stopOpacity={0.09}
                />

                <stop
                  offset="100%"
                  stopColor="#10b981"
                  stopOpacity={0}
                />
              </linearGradient>

              {/* Subtle chart glow */}
              <filter
                id={`${gradientId}-glow`}
                x="-50%"
                y="-50%"
                width="200%"
                height="200%"
              >
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Grid */}
            <CartesianGrid
              vertical={false}
              stroke="rgba(148,163,184,0.10)"
              strokeDasharray="3 5"
            />

            {/* X axis */}
            <XAxis
              dataKey="timestamp"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              tickFormatter={(value: number) =>
                formatAxisDate(value, data.length)
              }
              tick={{
                fontSize: 10,
                fill: "#858e88",
                fontFamily: "monospace",
              }}
              tickLine={false}
              axisLine={{
                stroke: "rgba(148,163,184,0.12)",
              }}
              tickMargin={12}
              minTickGap={32}
            />

            {/* Y axis */}
            <YAxis
              orientation="right"
              width={75}
              domain={domain}
              tickFormatter={(value: number) =>
                formatPrice(value, currency)
              }
              tick={{
                fontSize: 10,
                fill: "#858e88",
                fontFamily: "monospace",
              }}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickCount={5}
            />

            {/* Custom tooltip */}
            <Tooltip
              content={
                <CustomTooltip currency={currency} />
              }
              cursor={{
                stroke: "rgba(52,211,153,0.35)",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
              isAnimationActive={!prefersReducedMotion}
            />

            {/* Target price reference */}
            {targetPrice != null &&
              Number.isFinite(Number(targetPrice)) &&
              Number(targetPrice) >= 0 && (
                <ReferenceLine
                  y={Number(targetPrice)}
                  stroke="#fbbf24"
                  strokeWidth={1.3}
                  strokeDasharray="5 5"
                  label={{
                    value: `TARGET · ${formatPrice(
                      Number(targetPrice),
                      currency
                    )}`,
                    position: "insideTopRight",
                    fill: "#fbbf24",
                    fontSize: 10,
                    fontFamily: "monospace",
                  }}
                />
              )}

            {/* Main price area */}
            <Area
              type="monotone"
              dataKey="price"
              name="Price"
              stroke="#34d399"
              strokeWidth={2.4}
              strokeLinecap="round"
              fill={`url(#${gradientId})`}
              activeDot={{
                r: 5,
                fill: "#34d399",
                stroke: "#07130e",
                strokeWidth: 2,
              }}
              dot={false}
              isAnimationActive={!prefersReducedMotion}
              animationDuration={1100}
              animationEasing="ease-out"
            />

            {/* Latest price marker */}
            <ReferenceDot
              x={latest.timestamp}
              y={latest.price}
              r={4}
              fill="#34d399"
              stroke="#07130e"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* --------------------------------
          HISTORICAL HIGH / LOW
      -------------------------------- */}

      <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-4">

        {/* Lowest */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-emerald-500/20 bg-emerald-500/[0.07]">
            <TrendingDown className="h-3.5 w-3.5 text-emerald-400" />
          </div>

          <div className="min-w-0">
            <p className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground">
              HISTORICAL LOW
            </p>

            <p className="mt-1 truncate font-mono text-sm font-semibold text-emerald-400 tabular-nums">
              {formatPrice(stats.lowest.price, currency)}
            </p>
          </div>
        </div>

        {/* Highest */}
        <div className="flex min-w-0 items-center justify-end gap-2.5">
          <div className="min-w-0 text-right">
            <p className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground">
              HISTORICAL HIGH
            </p>

            <p className="mt-1 truncate font-mono text-sm font-semibold text-foreground tabular-nums">
              {formatPrice(stats.highest.price, currency)}
            </p>
          </div>

          <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-border bg-secondary">
            <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Historical range caption */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[9px] text-muted-foreground">
          Based on {data.length} verified price records
        </span>

        <span className="font-mono text-[9px] text-muted-foreground">
          {stats.first.date} — {latest.date}
        </span>
      </div>
    </div>
  );
}
