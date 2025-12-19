import { TrendingDown, Clock, ShoppingBag, Users } from "lucide-react"

const stats = [
  {
    icon: TrendingDown,
    value: "47%",
    label: "Average savings per purchase",
    subtext: "Users save on average",
  },
  {
    icon: Clock,
    value: "< 5 sec",
    label: "Lightning-fast results",
    subtext: "Get prices instantly",
  },
  {
    icon: ShoppingBag,
    value: "50+",
    label: "Retailers tracked",
    subtext: "All major stores",
  },
  {
    icon: Users,
    value: "100K+",
    label: "Happy shoppers",
    subtext: "Join the community",
  },
]

export function StatsSection() {
  return (
    <section className="w-full border-y border-border bg-secondary/30 py-16">
      <div className="container mx-auto">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                  <stat.icon className="h-6 w-6 text-accent" />
                </div>
                <div className="mb-1 text-3xl font-bold">{stat.value}</div>
                <div className="mb-1 font-medium text-foreground">{stat.label}</div>
                <div className="text-sm text-muted-foreground">{stat.subtext}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
