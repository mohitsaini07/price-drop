import Link from "next/link";
import { Tag } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
            <Tag className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-semibold text-foreground">PriceDrop</span>
          <span className="text-xs text-muted-foreground">
            · Real-time price intelligence
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground">
          <Link href="#workflow" className="hover:text-foreground transition-colors">
            Workflow
          </Link>
          <Link href="#intelligence" className="hover:text-foreground transition-colors">
            Intelligence
          </Link>
          <Link href="#features" className="hover:text-foreground transition-colors">
            Features
          </Link>
          <Link href="/dashboard" className="hover:text-foreground transition-colors">
            Dashboard
          </Link>
        </div>

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} PriceDrop. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
