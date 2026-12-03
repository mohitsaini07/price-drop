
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

export function ScrollStorytelling() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !containerRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Line-by-line text reveal
      gsap.from(".reveal-line-inner", {
        yPercent: 110,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".reveal-lines-block",
          start: "top 78%",
          once: true,
        },
      });

      // 2. Sideways text transition driven by vertical scroll
      gsap.to(".marquee-track", {
        xPercent: -35,
        ease: "none",
        scrollTrigger: {
          trigger: ".marquee-section",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });

      // 3. Pinned heading on desktop screens
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        ScrollTrigger.create({
          trigger: ".workflow-pin-section",
          start: "top 96px",
          end: "bottom bottom",
          pin: ".workflow-pinned-col",
          pinSpacing: false,
        });
      });

      // 4. Step cards subtle reveal
      gsap.utils.toArray<HTMLElement>(".workflow-step-card").forEach((card) => {
        gsap.from(card, {
          opacity: 0.35,
          y: 24,
          duration: 0.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card,
            start: "top 82%",
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef}>
      {/* Pinned Heading + Scroll-Triggered Product Workflow */}
      <section
        id="workflow"
        className="workflow-pin-section mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="workflow-pinned-col space-y-5">
              <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
                Workflow
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                Track Every Price.
                <br />
                Know When Prices Drop.
                <br />
                <span className="text-muted-foreground">
                  Make Smarter Buying Decisions.
                </span>
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                Every step is built for reliability—from SSRF-safe URL validation to
                idempotent price alerts backed by real database history.
              </p>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="workflow-step-card rounded-2xl border border-border bg-card p-6 transition-colors hover:border-emerald-500/30 sm:p-8"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">
                        STEP {item.step}
                      </span>
                    </div>
                    <span className="rounded-full border border-border bg-secondary px-3 py-1 text-[11px] font-medium text-muted-foreground">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sideways Scroll-Driven Typography */}
      <section
        aria-hidden="true"
        className="marquee-section overflow-hidden border-y border-border bg-secondary/20 py-10 sm:py-14"
      >
        <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap font-mono text-3xl font-bold tracking-tight text-foreground/20 sm:text-5xl lg:text-6xl">
          <span>TRACK → MONITOR → ANALYZE → SAVE</span>
          <span className="text-emerald-400/40">•</span>
          <span>TRACK → MONITOR → ANALYZE → SAVE</span>
          <span className="text-emerald-400/40">•</span>
          <span>TRACK → MONITOR → ANALYZE → SAVE</span>
        </div>
      </section>

      {/* Line-by-Line Editorial Text Reveal */}
      <section
        id="intelligence"
        className="mx-auto max-w-5xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32 "
      >
        <p className="mb-6 font-mono text-xs uppercase tracking-widest text-emerald-400">
          Price Intelligence
        </p>
        <div className="reveal-lines-block space-y-2 sm:space-y-3">
          {EDITORIAL_LINES.map((line, idx) => (
            <div key={line} className="overflow-hidden">
              <p
                className={`reveal-line-inner text-2xl font-semibold tracking-tight sm:text-4xl lg:text-5xl ${
                  idx >= 2 ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {line}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
