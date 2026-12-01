"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Bell, CheckCircle2, TrendingDown, ShieldCheck } from "lucide-react";

const DEMO_SERIES = [349, 349, 339, 345, 329, 319, 299, 299, 279, 248];
const WIDTH = 420;
const HEIGHT = 120;

function buildPath(values: number[]) {
  const min = Math.min(...values) - 10;
  const max = Math.max(...values) + 10;
  return values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * WIDTH;
      const y = HEIGHT - ((v - min) / (max - min)) * HEIGHT;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

export function HeroDashboardPreview() {
  const prefersReducedMotion = useReducedMotion();
  const linePath = buildPath(DEMO_SERIES);

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto mt-14 max-w-5xl"
    >
      {/* Controlled ambient emerald glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-10 -top-10 h-64 rounded-full bg-emerald-500/15 blur-[96px]"
      />

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111114]/95 shadow-2xl backdrop-blur-xl">
        {/* Window chrome */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            <span className="ml-3 font-mono text-xs text-muted-foreground">
              app.pricedrop / overview
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Interactive Preview · Demo Data
          </span>
        </div>

        {/* Main preview body */}
        <div className="grid gap-6 p-6 md:grid-cols-12">
          {/* Left: KPI & Price History Chart */}
          <div className="space-y-4 md:col-span-7">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-border bg-secondary/50 p-3.5 text-left">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Tracked
                </p>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-foreground">
                  14
                </p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/50 p-3.5 text-left">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Recent Drops
                </p>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-emerald-400">
                  4
                </p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/50 p-3.5 text-left">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Potential Savings
                </p>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-foreground">
                  $242
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-secondary/35 p-4 text-left">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Sony WH-1000XM5 Wireless Headphones
                  </p>
                  <div className="mt-0.5 flex items-baseline gap-2.5">
                    <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
                      $248.00
                    </span>
                    <span className="font-mono text-xs text-muted-foreground line-through tabular-nums">
                      $349.00
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-xs font-medium text-emerald-400">
                      <TrendingDown className="h-3 w-3" />
                      -28.9%
                    </span>
                  </div>
                </div>
                <span className="rounded-md border border-border bg-background/60 px-2 py-1 font-mono text-[11px] text-muted-foreground">
                  30D History
                </span>
              </div>

              <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                className="h-28 w-full overflow-visible"
                role="img"
                aria-label="Demo price history chart showing drop from $349 to $248"
              >
                <defs>
                  <linearGradient id="heroLineFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={`${linePath} L ${WIDTH} ${HEIGHT} L 0 ${HEIGHT} Z`}
                  fill="url(#heroLineFill)"
                />
                <motion.path
                  d={linePath}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.4, delay: 0.4, ease: "easeOut" }}
                />
              </svg>
            </div>
          </div>

          {/* Right: Product Cards & Live Alert */}
          <div className="flex flex-col justify-between space-y-3 md:col-span-5">
            <div className="space-y-2.5 text-left">
              {[
                {
                  name: "Keychron Q1 Pro Mechanical Keyboard",
                  domain: "amazon.com",
                  price: "$169.00",
                  delta: "-15.1%",
                  status: "Target Hit",
                },
                {
                  name: "LG UltraGear 27\" OLED Monitor",
                  domain: "bestbuy.com",
                  price: "$649.99",
                  delta: "-13.3%",
                  status: "All-Time Low",
                },
              ].map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl border border-border bg-secondary/40 p-3.5 transition-colors hover:border-white/15"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        {item.domain}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                      {item.status}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="font-mono text-base font-semibold tabular-nums text-foreground">
                      {item.price}
                    </span>
                    <span className="font-mono text-xs font-medium text-emerald-400 tabular-nums">
                      {item.delta}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Notification Toast Preview */}
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [0, -4, 0] }
              }
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3.5 text-left"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                <Bell className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-emerald-300">
                  Target Price Alert Sent
                </p>
                <p className="truncate text-[11px] text-emerald-200/75">
                  Dropped below $260.00 threshold · Just now
                </p>
              </div>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            </motion.div>

            <div className="flex items-center justify-between px-1 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Verified checks · No fabricated ticks
              </span>
              <span className="font-mono">UTC Sync</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
