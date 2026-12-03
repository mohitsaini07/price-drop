"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, Sparkles, TrendingDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import AuthModal from "@/components/AuthModal";
import { HeroDashboardPreview } from "@/components/landing/HeroDashboardPreview";

interface HeroSectionProps {
  isAuthenticated: boolean;
}

export function HeroSection({ isAuthenticated }: HeroSectionProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const fadeUp = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.55,
            delay,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        };

  return (
    <section className="relative overflow-hidden border-b border-border grid-pattern pt-20 pb-24 md:pt-28 md:pb-32">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <motion.h1
          {...fadeUp(0.08)}
          className="font-ibm mx-auto max-w-4xl text-4xl tracking-tight text-balance text-foreground sm:text-8xl"
        >
          Stop overpaying.{" "}
          <span className="bg-linear-to-r from-emerald-400 via-emerald-300 to-teal-200 bg-clip-text text-transparent">
            Buy at the exact drop.
          </span>
        </motion.h1>

        <motion.p
          {...fadeUp(0.16)}
          className="font-ibm mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-base"
        >
          Paste any supported product URL. PriceDrop extracts live pricing,
          records verified historical ticks, and notifies you the moment your
          target price hits.
        </motion.p>

        <motion.div
          {...fadeUp(0.24)}
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
        >
          {isAuthenticated ? (
            <Button
              asChild
              size="lg"
              className="group relative h-12 overflow-hidden rounded-full bg-emerald-500 px-8 text-base font-semibold text-emerald-950 shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:scale-[1.02] hover:bg-emerald-400 hover:shadow-xl hover:shadow-emerald-500/30"
            >
              <Link
                href="/dashboard"
                className="flex items-center gap-2 group/link text-sm"
              >
                Start Tracking
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1" />
              </Link>
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={() => setShowAuthModal(true)}
              className="group relative h-12 overflow-hidden rounded-full bg-emerald-500 px-8 text-base font-semibold text-emerald-950 shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:scale-[1.02] hover:bg-emerald-400 hover:shadow-xl hover:shadow-emerald-500/30"
            >
              Start Tracking
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
            </Button>
          )}

          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-12 rounded-full border-border bg-secondary/60 px-6 text-foreground hover:bg-secondary hover:text-white"
          >
            <Link href="#workflow">
              Explore Features
              <ChevronDown className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </motion.div>

        <HeroDashboardPreview />
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </section>
  );
}
