import { Shield, Bell, TrendingUp, Sparkles, Mail, Lock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const features = [
  {
    icon: Mail,
    title: "Email Price Drop Alerts",
    description: "Get instant email notifications when prices drop so you never miss a deal.",
  },
  {
    icon: Shield,
    title: "Price History Charts",
    description: "See historical pricing data to make informed purchasing decisions.",
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    description: "Set custom price alerts and never miss a great deal again.",
  },
  {
    icon: TrendingUp,
    title: "Trend Analysis",
    description: "AI-powered insights predict the best time to buy based on price patterns.",
  },
  {
    icon: Sparkles,
    title: "Universal Compatibility",
    description: "Works with 50+ retailers including Amazon, Walmart, Target, and more.",
  },
  {
    icon: Lock,
    title: "Privacy First",
    description: "We never sell your data. Your shopping habits stay private.",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="bg-secondary/30 py-20 md:py-32 w-full">
      <div className="container mx-auto">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-balance md:text-4xl lg:text-5xl">
            Powerful features for <span className="text-accent">smart shopping</span>
          </h2>
          <p className="text-lg text-muted-foreground text-balance">
            Everything you need to save money and shop with confidence
          </p>
        </div>

        <div className="mx-auto max-w-6xl">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card
                key={feature.title}
                className="border-border bg-card transition-all hover:border-accent/50 hover:shadow-lg"
              >
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                    <feature.icon className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
