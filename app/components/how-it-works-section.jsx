import { Link2, Search, Mail } from "lucide-react"

const steps = [
  {
    icon: Link2,
    number: "01",
    title: "Paste Product Link",
    description: "Copy any product URL from Amazon, Walmart, eBay, or 50+ other retailers.",
  },
  {
    icon: Search,
    number: "02",
    title: "We Scan & Compare",
    description: "Our AI scrapes prices across all major retailers in real-time to find the best deal.",
  },
  {
    icon: Mail,
    number: "03",
    title: "Get Email Alerts",
    description: "Receive instant email notifications when prices drop on your watched products.",
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 md:py-32 w-full">
      <div className="container mx-auto">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-balance md:text-4xl lg:text-5xl">
            How  <span className="text-accent">
              PriceDrop
            </span> works
          </h2>
          <p className="text-lg text-muted-foreground text-balance">
            Three simple steps to unlock massive savings on every purchase
          </p>
        </div>

        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="group relative rounded-xl border border-border bg-card p-8 transition-all hover:border-accent/50 hover:shadow-lg"
              >
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="absolute right-0 top-1/2 hidden h-px w-8 -translate-y-1/2 translate-x-full bg-border md:block" />
                )}

                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-accent/10 group-hover:bg-accent/20 transition-colors">
                    <step.icon className="h-7 w-7 text-accent" />
                  </div>
                  <span className="text-4xl font-bold text-muted-foreground/30">{step.number}</span>
                </div>

                <h3 className="mb-3 text-xl font-semibold">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
