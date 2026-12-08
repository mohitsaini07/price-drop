import Link from "next/link";
import { Tag } from "lucide-react";

const productLinks = [
  { href: "#workflow", label: "How it works" },
  { href: "#intelligence", label: "Price intelligence" },
  { href: "#features", label: "Features" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-background py-10">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Tag className="h-3.5 w-3.5" />
            </span>
            PriceDrop
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            Track the products you care about and make buying decisions with verified price history.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground md:justify-end">
          {productLinks.map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-border pt-5 text-xs text-muted-foreground md:col-span-2">
          © {new Date().getFullYear()} PriceDrop. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
