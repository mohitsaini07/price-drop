import Link from "next/link";
import { Tag } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative border-t border-border bg-background pt-20 pb-10 overflow-hidden">
      {/* Subtle Background Gradient/Pattern */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background to-muted/10 pointer-events-none" />
      
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Navigation Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 mb-16 text-xs uppercase tracking-wider text-muted-foreground">
          <div className="flex flex-col gap-3">
            <span className="text-foreground font-semibold mb-1">Products</span>
            <Link href="/products" className="hover:text-foreground transition-colors">Satellites</Link>
            <Link href="/software" className="hover:text-foreground transition-colors">Software</Link>
            <Link href="/payloads" className="hover:text-foreground transition-colors">Payloads</Link>
          </div>
          
          <div className="flex flex-col gap-3">
            <span className="text-foreground font-semibold mb-1">Mission</span>
            <Link href="#workflow" className="hover:text-foreground transition-colors">Workflow</Link>
            <Link href="#intelligence" className="hover:text-foreground transition-colors">Intelligence</Link>
            <Link href="#features" className="hover:text-foreground transition-colors">Features</Link>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-foreground font-semibold mb-1">Company</span>
            <Link href="/about" className="hover:text-foreground transition-colors">About</Link>
            <Link href="/careers" className="hover:text-foreground transition-colors">Careers</Link>
            <Link href="/news" className="hover:text-foreground transition-colors">News</Link>
            <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
          </div>

          <div className="col-span-2 md:col-span-2 lg:col-span-3 flex flex-col gap-3 justify-end">
            <div className="flex items-center gap-6 text-sm">
              <Link href="https://linkedin.com" target="_blank" className="hover:text-foreground transition-colors">LinkedIn</Link>
              <Link href="https://x.com" target="_blank" className="hover:text-foreground transition-colors">X</Link>
              <Link href="https://instagram.com" target="_blank" className="hover:text-foreground transition-colors">Instagram</Link>
              <Link href="https://youtube.com" target="_blank" className="hover:text-foreground transition-colors">YouTube</Link>
            </div>
          </div>
        </div>

        {/* Massive Branding Text (like TURION in the image) */}
        <div className="relative mb-12 select-none">
          <h2 className="font-playwrite font-extrabold text-[10vw] md:text-[10vw] lg:text-[12vw] leading-none tracking-tight text-foreground opacity-90">
            PriceDrop
          </h2>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Tag className="h-2.5 w-2.5" />
            </div>
            <span>© {new Date().getFullYear()} PriceDrop. All rights reserved.</span>
          </div>
          
          <div className="flex items-center gap-6">
            <Link href="/terms" className="hover:text-foreground transition-colors">Terms & Conditions</Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}