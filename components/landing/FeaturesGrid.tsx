import {
  Activity,
  BellRing,
  LineChart,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

const FEATURES = [
  {
    icon: LineChart,
    title: "Verified Price History",
    description:
      "Every price change is stored with exact timestamps, lowest/highest bounds, and zero fabricated ticks.",
  },
  {
    icon: BellRing,
    title: "Target-Price & Drop Alerts",
    description:
      "Trigger alerts on any drop, custom target prices, or all-time lows with idempotent email delivery.",
  },
  {
    icon: RefreshCw,
    title: "Failure Detection & Retries",
    description:
      "Scraping errors are logged cleanly without corrupting history, with one-click manual re-check support.",
  },
  {
    icon: SlidersHorizontal,
    title: "Per-Product Controls",
    description:
      "Pause monitoring, adjust target thresholds, or toggle alerts independently for every tracked item.",
  },
  {
    icon: Activity,
    title: "Analytics Dashboard",
    description:
      "Monitor total potential savings, recent drops, target hits, and check health from a dedicated workspace.",
  },
  {
    icon: ShieldCheck,
    title: "Security & Privacy First",
    description:
      "Strict Row Level Security, SSRF-protected URL validation, and encrypted OAuth sessions via Supabase.",
  },
];

export function FeaturesGrid() {
  return (
    <section
      id="features"
      className="border-t border-border bg-secondary/15 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
            Capabilities
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Engineered for accuracy, not noise.
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Everything you need to track products reliably and act on real price movements.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-white/15"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-base font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
