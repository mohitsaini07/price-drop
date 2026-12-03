
"use client";

import {
  Activity,
  ArrowDownRight,
  BellRing,
  Check,
  ChevronRight,
  Clock3,
  LineChart,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Target,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import type { LucideIcon } from "lucide-react";

const FEATURES = [
  {
    number: "01",
    label: "PRICE INTELLIGENCE",
    icon: LineChart,
    title: "Verified Price History",
    description:
      "Every price change is stored with exact timestamps, lowest/highest bounds, and zero fabricated ticks.",
    visual: "history",
  },
  {
    number: "02",
    label: "SMART NOTIFICATIONS",
    icon: BellRing,
    title: "Target-Price & Drop Alerts",
    description:
      "Trigger alerts on any drop, custom target prices, or all-time lows with idempotent email delivery.",
    visual: "alerts",
  },
  {
    number: "03",
    label: "RELIABILITY",
    icon: RefreshCw,
    title: "Failure Detection & Retries",
    description:
      "Scraping errors are logged cleanly without corrupting history, with one-click manual re-check support.",
    visual: "retries",
  },
  {
    number: "04",
    label: "FLEXIBLE MONITORING",
    icon: SlidersHorizontal,
    title: "Per-Product Controls",
    description:
      "Pause monitoring, adjust target thresholds, or toggle alerts independently for every tracked item.",
    visual: "controls",
  },
  {
    number: "05",
    label: "INSIGHTS",
    icon: Activity,
    title: "Analytics Dashboard",
    description:
      "Monitor total potential savings, recent drops, target hits, and check health from a dedicated workspace.",
    visual: "analytics",
  },
  {
    number: "06",
    label: "PROTECTION",
    icon: ShieldCheck,
    title: "Security & Privacy First",
    description:
      "Strict Row Level Security, SSRF-protected URL validation, and encrypted OAuth sessions via Supabase.",
    visual: "security",
  },
] as const;

type Feature = (typeof FEATURES)[number];

function PriceHistoryVisual({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const chartPath =
    "M0 104 C28 96 39 78 67 84 S111 105 139 69 S190 82 219 62 S261 71 292 38 S341 51 371 29 S426 45 454 16 S503 30 560 5";

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-2xl border border-emerald-400/[0.12] bg-[#080F0D]/90 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.22)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] tracking-[0.15em] text-white/35">
            PRICE MOVEMENT
          </p>
          <p className="mt-1 text-xs font-medium text-white/85">
            Historical price records
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-2.5 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="font-mono text-[9px] text-emerald-300">
            VERIFIED TICKS
          </span>
        </div>
      </div>

      <div className="mt-5">
        <svg
          viewBox="0 0 560 135"
          className="h-[110px] w-full overflow-visible sm:h-[125px]"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient
              id="price-history-gradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </linearGradient>

            <linearGradient
              id="price-line-gradient"
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#6EE7B7" />
            </linearGradient>
          </defs>

          {[20, 55, 90, 125].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="560"
              y2={y}
              stroke="white"
              strokeOpacity="0.07"
              strokeDasharray="4 6"
            />
          ))}

          <path
            d={`${chartPath} L560 135 L0 135 Z`}
            fill="url(#price-history-gradient)"
          />

          <motion.path
            d={chartPath}
            fill="none"
            stroke="url(#price-line-gradient)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reducedMotion ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: 1.8,
              ease: [0.16, 1, 0.3, 1],
              delay: 0.2,
            }}
          />

          <circle
            cx="560"
            cy="5"
            r="5"
            fill="#6EE7B7"
            stroke="#080F0D"
            strokeWidth="3"
          />
        </svg>

        <div className="mt-2 flex justify-between font-mono text-[9px] text-white/30">
          <span>EARLIER RECORDS</span>
          <span>LATEST RECORDS</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.07] pt-3">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="text-[10px] text-white/50">
            Recorded price changes
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Clock3 className="h-3 w-3 text-white/35" />
          <span className="text-[10px] text-white/50">
            Exact timestamps
          </span>
        </div>
      </div>
    </div>
  );
}

function AlertsVisual() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-indigo-300/10 bg-[#101522] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] tracking-[0.15em] text-white/35">
          ALERT CONFIGURATION
        </span>
        <BellRing className="h-4 w-4 text-indigo-300" />
      </div>

      <div className="mt-4 rounded-xl border border-indigo-300/10 bg-white/[0.035] p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
            <Target className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white/90">
              Target-price alert
            </p>
            <p className="mt-1 text-[10px] text-white/40">
              Notify when your target is reached
            </p>
          </div>

          <span className="rounded-full border border-indigo-300/15 bg-indigo-300/[0.08] px-2 py-1 font-mono text-[8px] text-indigo-200">
            RULE
          </span>
        </div>

        <div className="mt-4 h-px bg-white/[0.07]" />

        <div className="mt-3 space-y-2.5">
          {[
            "Any price drop",
            "Custom target price",
            "All-time low",
          ].map((item) => (
            <div key={item} className="flex items-center gap-2.5">
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-[11px] text-white/65">{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[10px] text-white/35">
          Email alert delivery
        </span>
        <span className="flex items-center gap-1.5 text-[10px] text-indigo-300">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-300" />
          Configurable rules
        </span>
      </div>
    </div>
  );
}

function MiniVisual({ feature }: { feature: Feature }) {
  if (feature.visual === "retries") {
    return (
      <div
        aria-hidden="true"
        className="mt-6 rounded-xl border border-white/[0.07] bg-black/20 p-3.5"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-[9px] tracking-wider text-white/35">
            CHECK WORKFLOW
          </span>
          <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
        </div>

        {[
          { label: "Error logged", status: "RECORDED" },
          { label: "Retry workflow", status: "HANDLED" },
          { label: "Price history", status: "PRESERVED" },
        ].map((item, index) => (
          <div
            key={item.label}
            className="flex items-center gap-2.5 py-2"
          >
            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-400/15 bg-emerald-400/[0.08]">
              <Check className="h-3 w-3 text-emerald-400" />
            </div>

            <span className="flex-1 text-[10px] text-white/65">
              {item.label}
            </span>

            <span className="font-mono text-[8px] text-emerald-400/70">
              {item.status}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (feature.visual === "controls") {
    return (
      <div
        aria-hidden="true"
        className="mt-6 rounded-xl border border-white/[0.07] bg-black/20 p-3.5"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-[9px] tracking-wider text-white/35">
            PRODUCT SETTINGS
          </span>
          <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-400" />
        </div>

        {[
          "Price monitoring",
          "Email notifications",
          "Target threshold",
        ].map((label, index) => (
          <div
            key={label}
            className="flex items-center justify-between gap-2 border-b border-white/[0.05] py-2 last:border-0"
          >
            <span className="text-[10px] text-white/65">{label}</span>

            {index === 2 ? (
              <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-1 font-mono text-[9px] text-white/60">
                CUSTOM
              </span>
            ) : (
              <span className="relative h-4 w-7 rounded-full bg-emerald-500/30">
                <span className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full bg-emerald-400" />
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (feature.visual === "analytics") {
    return (
      <div
        aria-hidden="true"
        className="mt-6 rounded-xl border border-white/[0.07] bg-black/20 p-3.5"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] tracking-wider text-white/35">
            PERFORMANCE OVERVIEW
          </span>
          <Activity className="h-3.5 w-3.5 text-emerald-400" />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {["Potential savings", "Recent drops", "Target hits"].map(
            (item) => (
              <div
                key={item}
                className="min-w-0 rounded-lg border border-white/[0.05] bg-white/[0.025] p-2"
              >
                <p className="truncate text-[8px] leading-4 text-white/40">
                  {item}
                </p>
                <p className="mt-1 font-mono text-base text-white/75">
                  —
                </p>
              </div>
            )
          )}
        </div>

        <div className="mt-4 flex h-10 items-end gap-1.5">
          {[30, 48, 37, 65, 48, 82, 56, 92, 70, 100, 77, 94].map(
            (height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t-sm bg-gradient-to-t from-emerald-600/30 to-emerald-400/80"
                style={{ height: `${height}%` }}
              />
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="mt-6 rounded-xl border border-white/[0.07] bg-black/20 p-3.5"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-[9px] tracking-wider text-white/35">
          SECURITY LAYERS
        </span>
        <LockKeyhole className="h-3.5 w-3.5 text-emerald-400" />
      </div>

      {[
        "Row Level Security",
        "URL validation",
        "OAuth session protection",
      ].map((item) => (
        <div key={item} className="flex items-center gap-2.5 py-2">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span className="text-[10px] text-white/65">{item}</span>
          <span className="ml-auto font-mono text-[8px] text-emerald-400/70">
            ENABLED
          </span>
        </div>
      ))}
    </div>
  );
}

export function FeaturesGrid() {
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = !!prefersReducedMotion;

  const reveal = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: {
            opacity: 0,
            y: 24,
          },
          whileInView: {
            opacity: 1,
            y: 0,
          },
          viewport: {
            once: true,
            amount: 0.12,
          },
          transition: {
            duration: 0.65,
            delay,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        };

  const cardHover = reduceMotion
    ? undefined
    : {
        y: -5,
        transition: { duration: 0.25 },
      };

  return (
    <section
      id="features"
      className="relative isolate overflow-hidden border-t border-border bg-background py-24 sm:py-32"
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-48 top-20 h-[450px] w-[450px] rounded-full bg-emerald-500/[0.045] blur-[120px]" />

        <div className="absolute -right-48 bottom-0 h-[450px] w-[450px] rounded-full bg-teal-500/[0.035] blur-[120px]" />

        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(128,128,128,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,0.025)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Section heading */}
        <div className="mb-12 flex flex-col justify-between gap-8 sm:mb-16 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <motion.div
              {...reveal(0)}
              className="mb-5 flex items-center gap-2"
            >
              <span className="h-px w-7 bg-emerald-400" />
              <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-emerald-400">
                CAPABILITIES / 06
              </span>
            </motion.div>

            <motion.h2
              {...reveal(0.08)}
              className="font-display text-4xl font-semibold leading-[1.12] tracking-[-0.045em] text-foreground text-balance sm:text-5xl lg:text-6xl"
            >
              Engineered for accuracy.
              <br />
              <span className="bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-200 bg-clip-text text-transparent">
                Designed for confidence.
              </span>
            </motion.h2>

            <motion.p
              {...reveal(0.16)}
              className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base"
            >
              Every feature has a purpose. From verified price records
              to intelligent alerts, everything works together to help
              you make better buying decisions.
            </motion.p>
          </div>

          <motion.div
            {...reveal(0.22)}
            className="hidden shrink-0 items-center gap-4 rounded-2xl border border-border bg-card/60 px-5 py-4 lg:flex"
          >
            <div className="flex -space-x-2">
              {[
                <LineChart key="chart" />,
                <BellRing key="bell" />,
                <ShieldCheck key="shield" />,
              ].map((Icon, index) => (
                <div
                  key={index}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-background bg-secondary text-emerald-400"
                >
                  {Icon}
                </div>
              ))}
            </div>

            <div>
              <p className="text-sm font-semibold text-foreground">
                Six integrated capabilities
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                One price-tracking workspace
              </p>
            </div>
          </motion.div>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">

          {/* Featured: Price History */}
          <motion.article
            {...reveal(0.05)}
            whileHover={cardHover}
            className="group relative isolate min-h-[430px] overflow-hidden rounded-[26px] border border-emerald-400/[0.12] bg-[#0D1713] p-6 shadow-[0_20px_70px_-35px_rgba(16,185,129,0.18)] transition-colors duration-300 hover:border-emerald-400/25 sm:p-8 md:col-span-7"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-emerald-400/[0.09] blur-[90px] transition-opacity duration-500 group-hover:bg-emerald-400/[0.14]" />

            <div className="relative z-10 max-w-[380px]">
              <div className="flex items-center gap-2">
                <LineChart className="h-4 w-4 text-emerald-400" />
                <span className="font-mono text-[9px] tracking-[0.16em] text-emerald-300/70">
                  {FEATURES[0].number} / {FEATURES[0].label}
                </span>
              </div>

              <h3 className="mt-5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {FEATURES[0].title}
              </h3>

              <p className="mt-3 max-w-sm text-sm leading-7 text-white/50">
                {FEATURES[0].description}
              </p>
            </div>

            <div className="relative mt-8 md:absolute md:bottom-6 md:right-6 md:w-[62%] lg:right-8">
              <PriceHistoryVisual reducedMotion={reduceMotion} />
            </div>

            <div className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" />
          </motion.article>

          {/* Featured: Alerts */}
          <motion.article
            {...reveal(0.12)}
            whileHover={cardHover}
            className="group relative isolate min-h-[430px] overflow-hidden rounded-[26px] border border-indigo-300/[0.12] bg-[#111522] p-6 transition-colors duration-300 hover:border-indigo-300/25 sm:p-8 md:col-span-5"
          >
            <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-indigo-400/[0.08] blur-[100px] transition-opacity duration-500 group-hover:bg-indigo-400/[0.13]" />

            <div className="relative z-10">
              <div className="flex items-center gap-2">
                <BellRing className="h-4 w-4 text-indigo-300" />
                <span className="font-mono text-[9px] tracking-[0.16em] text-indigo-200/65">
                  {FEATURES[1].number} / {FEATURES[1].label}
                </span>
              </div>

              <h3 className="mt-5 text-2xl font-semibold tracking-tight text-white">
                {FEATURES[1].title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-white/50">
                {FEATURES[1].description}
              </p>

              <div className="mt-7">
                <AlertsVisual />
              </div>
            </div>
          </motion.article>

          {/* Supporting feature cards */}
          {FEATURES.slice(2).map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.article
                key={feature.title}
                {...reveal(0.08 + index * 0.07)}
                whileHover={cardHover}
                className="group relative isolate overflow-hidden rounded-[24px] border border-border bg-card/75 p-5 transition-colors duration-300 hover:border-emerald-400/25 hover:bg-card sm:p-6 md:col-span-6 lg:col-span-3"
              >
                {/* Hover glow */}
                <div className="pointer-events-none absolute -right-20 -top-20 -z-10 h-40 w-40 rounded-full bg-emerald-400/[0.045] blur-[65px] transition-all duration-500 group-hover:bg-emerald-400/[0.09]" />

                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/15 bg-emerald-500/[0.08] text-emerald-400 transition-all duration-300 group-hover:border-emerald-400/30 group-hover:bg-emerald-400/15">
                    <Icon className="h-[18px] w-[18px]" />
                  </div>

                  <span className="font-mono text-[10px] tracking-wider text-muted-foreground/50">
                    {feature.number}
                  </span>
                </div>

                <p className="mt-5 font-mono text-[9px] tracking-[0.15em] text-emerald-400/75">
                  {feature.label}
                </p>

                <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight text-foreground">
                  {feature.title}
                </h3>

                <p className="mt-2 text-xs leading-6 text-muted-foreground">
                  {feature.description}
                </p>

                <MiniVisual feature={feature} />

                <div className="pointer-events-none absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-emerald-400 to-transparent transition-all duration-500 group-hover:w-full" />
              </motion.article>
            );
          })}
        </div>

        {/* Closing statement */}
        <motion.div
          {...reveal(0.25)}
          className="mt-10 flex flex-col gap-4 border-t border-border pt-7 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/[0.07]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            </div>

            <p className="text-xs text-muted-foreground">
              Built around reliable data, meaningful alerts, and user control.
            </p>
          </div>

          <a
            href="#workflow"
            className="group inline-flex items-center gap-2 text-xs font-medium text-foreground/70 transition-colors hover:text-emerald-400"
          >
            See how PriceDrop works
            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
