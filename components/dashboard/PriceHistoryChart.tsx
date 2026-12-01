"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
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

export function PriceHistoryChart({
  history,
  currency,
  targetPrice,
  height = 280,
}: PriceHistoryChartProps) {
  if (!history || history.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-border bg-secondary/20 px-4 text-center text-sm text-muted-foreground">
        No price history recorded yet. Future scheduled or manual checks will appear here.
      </div>
    );
  }

  const data = history.map((point) => ({
    date: new Date(point.checked_at).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    fullDate: new Date(point.checked_at).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    price: Number(point.price),
  }));

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "#a1a1aa" }}
            axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#a1a1aa" }}
            axisLine={false}
            tickLine={false}
            width={64}
            domain={["auto", "auto"]}
            tickFormatter={(val: number) => formatPrice(val, currency)}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#111114",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              fontSize: "12px",
              color: "#fafafa",
            }}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullDate ?? ""}
            formatter={(value: unknown) => [
              formatPrice(Number(value), currency),
              "Price",
            ]}
          />
          {targetPrice != null && (
            <ReferenceLine
              y={targetPrice}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              label={{
                value: `Target ${formatPrice(targetPrice, currency)}`,
                position: "insideTopRight",
                fill: "#f59e0b",
                fontSize: 11,
              }}
            />
          )}
          <Area
            type="monotone"
            dataKey="price"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#priceAreaGradient)"
            dot={{ r: 3, fill: "#10b981", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#34d399" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
