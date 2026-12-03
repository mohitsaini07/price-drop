
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Activity,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  Clock3,
  Link2,
  LockKeyhole,
  Package,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Paste a product URL",
    description:
      "Drop any product link from supported retailers. URLs are normalized and checked against duplicates automatically.",
    icon: Link2,
    badge: "URL Validation & Dedup",
    visual: "url",
  },
  {
    step: "02",
    title: "Extract product information",
    description:
      "Structured extraction captures the title, product image, current price, original MRP, currency, and stock availability.",
    icon: ScanSearch,
    badge: "Structured Extraction",
    visual: "extract",
  },
  {
    step: "03",
    title: "Monitor price changes",
    description:
      "Scheduled checks record every verified price change with timestamps, lowest/highest bounds, and failure retries.",
    icon: TrendingDown,
    badge: "Real Historical Ticks",
    visual: "monitor",
  },
  {
    step: "04",
    title: "Receive a price-drop notification",
    description:
      "Configure target prices or minimum drop percentages. Idempotent delivery ensures you never get duplicate alerts.",
    icon: Bell,
    badge: "Smart Target Alerts",
    visual: "notify",
  },
  {
    step: "05",
    title: "Make an informed purchase",
    description:
      "Compare current price against recorded lows and highs before clicking through to buy with confidence.",
    icon: CheckCircle2,
    badge: "Verified Savings",
    visual: "decision",
  },
] as const;

const EDITORIAL_LINES = [
  "Retailers shift prices quietly.",
  "Fake discounts hide real baselines.",
  "PriceDrop records every verified tick,",
  "surfaces true historical lows,",
  "and alerts you only when it matters.",
];

type VisualType = (typeof WORKFLOW_STEPS)[number]["visual"];

/* -------------------------------------------------------
   STEP 01 — URL VALIDATION
------------------------------------------------------- */

function URLVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-2xl border border-emerald-400/[0.13] bg-[#080F0D] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] tracking-[0.16em] text-white/35">
          PRODUCT INPUT
        </span>
        <span className="flex items-center gap-1.5 text-[9px] font-medium text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          VALIDATION
        </span>
      </div>

      <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
        <Link2 className="h-4 w-4 shrink-0 text-emerald-400" />

        <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-white/65">
          store.com/products/wireless...
        </span>

        <Check className="h-4 w-4 shrink-0 text-emerald-400" />
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-[10px] text-white/60">
            Supported retailer
          </span>
          <span className="ml-auto font-mono text-[9px] text-emerald-400">
            VALID
          </span>
        </div>

        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-[10px] text-white/60">
            Secure URL validation
          </span>
          <span className="ml-auto font-mono text-[9px] text-emerald-400">
            PASSED
          </span>
        </div>

        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-[10px] text-white/60">
            Duplicate check
          </span>
          <span className="ml-auto font-mono text-[9px] text-emerald-400">
            CHECKED
          </span>
        </div>
      </div>

      <div className="mt-4 border-t border-white/[0.07] pt-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] text-white/30">
            INPUT STATUS
          </span>
          <span className="font-mono text-[9px] text-emerald-300">
            READY FOR EXTRACTION
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   STEP 02 — STRUCTURED EXTRACTION
------------------------------------------------------- */

function ExtractionVisual() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-indigo-300/[0.12] bg-[#101522] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] tracking-[0.16em] text-white/35">
          EXTRACTED PRODUCT
        </span>
        <ScanSearch className="h-4 w-4 text-indigo-300" />
      </div>

      <div className="mt-5 flex gap-3">
        <div className="flex h-[86px] w-[86px] shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-gradient-to-br from-white/[0.08] to-white/[0.015]">
          <Package className="h-10 w-10 text-indigo-200/75" />
        </div>

        <div className="min-w-0 flex-1 py-1">
          <p className="text-[11px] font-medium text-white/90">
            Wireless headphones
          </p>
          <p className="mt-1 text-[9px] text-white/40">
            Product information
          </p>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-xl font-semibold tracking-tight text-white">
              ₹2,499
            </span>
            <span className="text-[10px] text-white/35 line-through">
              ₹3,499
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        {[
          ["CURRENCY", "INR"],
          ["AVAILABILITY", "In stock"],
          ["CURRENT PRICE", "Captured"],
          ["PRODUCT TITLE", "Extracted"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-white/[0.06] bg-white/[0.025] p-2.5"
          >
            <p className="font-mono text-[8px] tracking-wider text-white/35">
              {label}
            </p>
            <p className="mt-1 text-[10px] font-medium text-white/75">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
        <span className="text-[9px] text-white/35">
          Structured product data
        </span>
        <span className="flex items-center gap-1 text-[9px] text-indigo-300">
          <Check className="h-3 w-3" />
          Parsed
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   STEP 03 — PRICE MONITORING
------------------------------------------------------- */

function MonitoringVisual() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-emerald-400/[0.12] bg-[#080F0D] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <span className="font-mono text-[9px] tracking-[0.15em] text-white/35">
            PRICE MONITOR
          </span>
          <p className="mt-1 text-[10px] text-white/55">
            Historical price movement
          </p>
        </div>

        <Activity className="h-4 w-4 text-emerald-400" />
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="font-mono text-2xl font-semibold text-white">
            ₹2,499
          </p>
          <p className="mt-1 text-[9px] text-white/35">
            Latest recorded price
          </p>
        </div>

        <span className="rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-2 py-1 font-mono text-[8px] text-emerald-300">
          PRICE RECORDS
        </span>
      </div>

      <div className="mt-5">
        <svg
          viewBox="0 0 340 105"
          className="h-[100px] w-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="monitor-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[20, 50, 80].map((y) => (
            <line
              key={y}
              x1="0"
              x2="340"
              y1={y}
              y2={y}
              stroke="white"
              strokeOpacity="0.08"
              strokeDasharray="4 5"
            />
          ))}

          <path
            d="M0 15 C25 30 40 23 65 46 S105 25 134 51 S165 73 193 49 S235 62 260 37 S310 49 340 17 L340 105 L0 105 Z"
            fill="url(#monitor-fill)"
          />

          <path
            d="M0 15 C25 30 40 23 65 46 S105 25 134 51 S165 73 193 49 S235 62 260 37 S310 49 340 17"
            fill="none"
            stroke="#34D399"
            strokeWidth="2.3"
            strokeLinecap="round"
          />

          <circle cx="340" cy="17" r="4" fill="#6EE7B7" />
        </svg>

        <div className="mt-2 flex items-center justify-between font-mono text-[8px] text-white/30">
          <span>PREVIOUS RECORDS</span>
          <span>LATEST CHECK</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-white/[0.07] pt-3">
        <Clock3 className="h-3.5 w-3.5 text-emerald-400" />
        <span className="text-[9px] text-white/50">
          Timestamped historical records
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   STEP 04 — PRICE ALERTS
------------------------------------------------------- */

function NotificationVisual() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-violet-300/[0.12] bg-[#131321] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] tracking-[0.15em] text-white/35">
          NOTIFICATION CENTER
        </span>
        <Bell className="h-4 w-4 text-violet-300" />
      </div>

      <div className="mt-5 rounded-xl border border-violet-300/[0.12] bg-white/[0.035] p-3.5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-300/15 bg-violet-300/[0.09] text-violet-200">
            <TrendingDown className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-white/85">
              Target-price notification
            </p>
            <p className="mt-1 text-[9px] leading-relaxed text-white/40">
              A tracked product has reached its configured target.
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-lg bg-violet-300/[0.06] px-3 py-2.5">
          <span className="text-[9px] text-white/50">
            Configured target
          </span>
          <span className="font-mono text-sm font-semibold text-violet-200">
            ₹1,999
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-white/45">
            Target-price rules
          </span>
          <Target className="h-3.5 w-3.5 text-violet-300" />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[10px] text-white/45">
            Drop percentage conditions
          </span>
          <Check className="h-3.5 w-3.5 text-emerald-400" />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[10px] text-white/45">
            Duplicate alert protection
          </span>
          <Check className="h-3.5 w-3.5 text-emerald-400" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   STEP 05 — PURCHASE DECISION
------------------------------------------------------- */

function DecisionVisual() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-emerald-400/[0.12] bg-[#0D1713] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] tracking-[0.15em] text-white/35">
          PURCHASE INSIGHT
        </span>
        <ShieldCheck className="h-4 w-4 text-emerald-400" />
      </div>

      <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
        <p className="text-[10px] text-white/45">
          Current product price
        </p>

        <div className="mt-2 flex items-end justify-between">
          <span className="font-mono text-3xl font-semibold tracking-tight text-white">
            ₹1,899
          </span>

          <span className="mb-1 flex items-center gap-1 text-[9px] text-emerald-400">
            <TrendingDown className="h-3 w-3" />
            Price drop
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-white/[0.035] p-2.5">
            <p className="text-[8px] text-white/35">RECORDED LOW</p>
            <p className="mt-1 font-mono text-sm text-white/80">
              ₹1,849
            </p>
          </div>

          <div className="rounded-lg bg-white/[0.035] p-2.5">
            <p className="text-[8px] text-white/35">RECORDED HIGH</p>
            <p className="mt-1 font-mono text-sm text-white/80">
              ₹2,999
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        <p className="text-[10px] text-white/55">
          Compare historical pricing before you buy.
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   REUSABLE PRODUCT VISUAL
------------------------------------------------------- */

function WorkflowVisual({ type }: { type: VisualType }) {
  switch (type) {
    case "url":
      return <URLVisual />;

    case "extract":
      return <ExtractionVisual />;

    case "monitor":
      return <MonitoringVisual />;

    case "notify":
      return <NotificationVisual />;

    case "decision":
      return <DecisionVisual />;

    default:
      return null;
  }
}

/* -------------------------------------------------------
   MAIN COMPONENT
------------------------------------------------------- */

export function ScrollStorytelling() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      /* -----------------------------------------------
         MOTION: GENERAL SCROLL REVEALS
      ------------------------------------------------ */

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Workflow cards reveal individually
        gsap.utils
          .toArray<HTMLElement>(".workflow-step-card")
          .forEach((card, index) => {
            gsap.fromTo(
              card,
              {
                autoAlpha: 0,
                y: 35,
              },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.75,
                delay: index === 0 ? 0.05 : 0,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: card,
                  start: "top 82%",
                  once: true,
                },
              }
            );
          });

        // Workflow progress rail
        gsap.fromTo(
          ".workflow-progress-fill",
          {
            scaleY: 0,
          },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".workflow-steps-list",
              start: "top 65%",
              end: "bottom 60%",
              scrub: 0.8,
            },
          }
        );

        // Active step indicators
        const progressItems = gsap.utils.toArray<HTMLElement>(
          ".workflow-progress-item"
        );

        const setActiveStep = (activeIndex: number) => {
          progressItems.forEach((item, index) => {
            item.dataset.active = String(index === activeIndex);
          });
        };

        setActiveStep(0);

        gsap.utils
          .toArray<HTMLElement>(".workflow-step-card")
          .forEach((card, index) => {
            ScrollTrigger.create({
              trigger: card,
              start: "top 55%",
              end: "bottom 55%",
              onEnter: () => setActiveStep(index),
              onEnterBack: () => setActiveStep(index),
            });
          });

        // Sideways typography
        gsap.to(".marquee-track", {
          xPercent: -18,
          ease: "none",
          scrollTrigger: {
            trigger: ".marquee-section",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });

        // Editorial line-by-line reveal
        gsap.utils
          .toArray<HTMLElement>(".editorial-line-inner")
          .forEach((line, index) => {
            gsap.fromTo(
              line,
              {
                yPercent: 110,
                opacity: 0,
              },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.85,
                delay: index * 0.035,
                ease: "power4.out",
                scrollTrigger: {
                  trigger: line,
                  start: "top 86%",
                  once: true,
                },
              }
            );
          });

        // Small editorial intro animation
        gsap.fromTo(
          ".editorial-intro",
          {
            opacity: 0,
            y: 25,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".editorial-section",
              start: "top 75%",
              once: true,
            },
          }
        );
      });

      /* -----------------------------------------------
         DESKTOP: PINNED WORKFLOW HEADING
      ------------------------------------------------ */

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          ScrollTrigger.create({
            trigger: ".workflow-layout",
            start: "top top+=112",
            end: "bottom bottom",
            pin: ".workflow-pin-column",
            pinSpacing: false,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          });
        }
      );
    }, containerRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef}>

      {/* ===============================================
          SECTION 01 — PINNED WORKFLOW STORY
      =============================================== */}

      <section
        id="workflow"
        className="relative isolate overflow-hidden border-t border-border bg-background py-24 sm:py-32"
      >
        {/* Ambient lighting */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-60 top-20 h-[360px] w-[360px] transform-gpu rounded-full bg-emerald-500/[0.045] blur-[72px] sm:h-[500px] sm:w-[500px] sm:blur-[130px]" />

          <div className="absolute -right-60 bottom-20 h-[360px] w-[360px] transform-gpu rounded-full bg-teal-500/[0.035] blur-[72px] sm:h-[500px] sm:w-[500px] sm:blur-[130px]" />

          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(128,128,128,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,0.025)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="workflow-layout grid items-start gap-12 lg:grid-cols-12 lg:gap-16">

            {/* LEFT — PINNED EDITORIAL COLUMN */}
            <aside className="workflow-pin-column lg:col-span-5">
              <div className="relative">
                <div className="flex items-center gap-2">
                  <span className="h-px w-7 bg-emerald-400" />
                  <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-emerald-400">
                    THE PROCESS / 05 STEPS
                  </span>
                </div>

                <h2 className="font-display mt-7 text-4xl font-semibold leading-[1.12] tracking-[-0.05em] text-foreground text-balance sm:text-5xl xl:text-[58px]">
                  From one link
                  <br />
                  to a{" "}
                  <span className="bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-200 bg-clip-text text-transparent">
                    smarter buy.
                  </span>
                </h2>

                <p className="mt-6 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
                  Five connected steps turn an ordinary product URL into
                  actionable price intelligence. No guesswork. Just a
                  clear record of what actually happened.
                </p>

                {/* Workflow progress */}
                <div className="relative mt-10 hidden lg:block">
                  <div className="absolute bottom-3 left-[13px] top-3 w-px bg-border" />

                  <div className="workflow-progress-fill absolute bottom-3 left-[13px] top-3 w-px origin-top bg-emerald-400" />

                  <div className="relative space-y-5">
                    {WORKFLOW_STEPS.map((item, index) => (
                      <div
                        key={item.step}
                        data-active={index === 0 ? "true" : "false"}
                        className="workflow-progress-item flex items-center gap-4 text-muted-foreground transition-colors duration-300 data-[active=true]:text-foreground"
                      >
                        <span className="relative z-10 flex h-6.75 w-6.75 shrink-0 items-center justify-center rounded-full border border-border bg-background font-mono text-[9px] transition-all duration-300 data-[active=true]:border-emerald-400/50 data-[active=true]:bg-emerald-400/10 data-[active=true]:text-emerald-400">
                          {item.step}
                        </span>

                        <span className="text-xs font-medium">
                          {item.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Editorial footer */}
                <div className="mt-10 hidden items-center gap-3 border-t border-border pt-5 lg:flex">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07]">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Built around reliable data
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      Every step has a clear purpose.
                    </p>
                  </div>
                </div>
              </div>
            </aside>

            {/* RIGHT — WORKFLOW EXPERIENCE CARDS */}
            <div className="workflow-steps-list space-y-5 lg:col-span-7 lg:space-y-6">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;

                return (
                  <article
                    key={item.step}
                    className="workflow-step-card group relative isolate overflow-hidden rounded-[26px] border border-border bg-card/75 p-5 transition-colors duration-300 hover:border-emerald-400/25 hover:bg-card sm:p-7 lg:p-8"
                  >
                    {/* Background number */}
                    <span className="pointer-events-none absolute -right-1 -top-8 -z-10 select-none font-mono text-[145px] font-bold leading-none tracking-tighter text-foreground/25 transition-colors duration-500 group-hover:text-emerald-400/5">
                      {item.step}
                    </span>

                    <div className="grid gap-7 md:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] md:items-center md:gap-6">

                      {/* Step description */}
                      <div className="relative">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/8 text-emerald-400 transition-all duration-300 group-hover:border-emerald-400/35 group-hover:bg-emerald-400/13">
                            <Icon className="h-4 w-4" />
                          </div>

                          <span className="font-mono text-[9px] tracking-[0.16em] text-emerald-400/80">
                            STEP {item.step}
                          </span>
                        </div>

                        <h3 className="mt-5 max-w-xs text-xl font-semibold leading-snug tracking-[-0.03em] text-foreground sm:text-2xl">
                          {item.title}
                        </h3>

                        <p className="mt-3 max-w-sm text-xs leading-6 text-muted-foreground sm:text-sm sm:leading-7">
                          {item.description}
                        </p>

                        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-3 py-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          <span className="font-mono text-[8px] tracking-[0.12em] text-muted-foreground">
                            {item.badge.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      {/* Custom product interface */}
                      <div className="relative min-w-0 transition-transform duration-500 md:group-hover:translate-x-1">
                        <WorkflowVisual type={item.visual} />
                      </div>
                    </div>

                    {/* Bottom accent */}
                    <div className="pointer-events-none absolute bottom-0 left-0 h-px w-0 bg-linear-to-r from-emerald-400/70 to-transparent transition-all duration-700 group-hover:w-full" />
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===============================================
          SECTION 02 — SIDEWAYS TYPOGRAPHY
      =============================================== */}

      <section className="marquee-section relative overflow-hidden border-y border-border bg-secondary/12 py-12 sm:py-16">
        <div className="mb-7 flex items-center justify-center gap-3 sm:mb-9">
          <span className="h-px w-6 bg-emerald-400/60" />
          <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground">
            THE PRICE INTELLIGENCE LOOP
          </span>
          <span className="h-px w-6 bg-emerald-400/60" />
        </div>

        <div
          aria-hidden="true"
          className="marquee-track flex w-max items-center gap-8 whitespace-nowrap"
        >
          {[0, 1, 2, 3].map((repeat) => (
            <div
              key={repeat}
              className="flex shrink-0 items-center gap-8"
            >
              {[
                "TRACK",
                "MONITOR",
                "ANALYZE",
                "GET ALERTED",
                "BUY SMARTER",
              ].map((word, index) => (
                <div
                  key={`${repeat}-${word}`}
                  className="flex items-center gap-8"
                >
                  <span
                    className={`font-display text-4xl font-semibold tracking-[-0.055em] sm:text-6xl lg:text-7xl ${
                      index === 3
                        ? "text-emerald-400/75"
                        : "text-foreground/17"
                    }`}
                  >
                    {word}
                  </span>

                  <span className="font-mono text-2xl text-emerald-400/40 sm:text-3xl">
                    /
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ===============================================
          SECTION 03 — EDITORIAL PRICE INTELLIGENCE
      =============================================== */}

      <section
        id="intelligence"
        className="editorial-section relative overflow-hidden border-b border-border bg-background py-24 sm:py-32"
      >
        <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-emerald-500/[0.035] blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">

            {/* Editorial introduction */}
            <div className="editorial-intro lg:col-span-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                <span className="font-mono text-[9px] tracking-[0.18em] text-emerald-400">
                  PRICE INTELLIGENCE
                </span>
              </div>

              <h3 className="mt-6 text-lg font-semibold leading-snug tracking-tight text-foreground">
                The difference between a discount and a genuinely good deal.
              </h3>

              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                A single displayed price tells only part of the story.
                Historical context makes the difference.
              </p>

              <div className="mt-8 hidden items-center gap-2 text-[10px] text-muted-foreground lg:flex">
                <span className="h-px w-6 bg-emerald-400/60" />
                LOOK BEYOND THE PRICE TAG
              </div>
            </div>

            {/* Line-by-line editorial reveal */}
            <div className="lg:col-span-9">
              <div className="space-y-3 sm:space-y-5">
                {EDITORIAL_LINES.map((line, index) => (
                  <div
                    key={line}
                    className="overflow-hidden"
                  >
                    <p
                      className={`editorial-line-inner font-display text-2xl font-semibold leading-[1.2] tracking-[-0.045em] sm:text-4xl lg:text-[52px] ${
                        index < 2
                          ? "text-muted-foreground/60"
                          : index === 4
                            ? "bg-linear-to-r from-emerald-400 via-emerald-300 to-teal-200 bg-clip-text text-transparent"
                            : "text-foreground"
                      }`}
                    >
                      {line}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-10 flex items-center gap-3 border-t border-border pt-6">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07]">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Understand the price history before making your next purchase.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
