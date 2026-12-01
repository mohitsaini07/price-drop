"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";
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
          transition: { duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section className="relative overflow-hidden border-b border-border grid-pattern pt-20 pb-24 md:pt-28 md:pb-32">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          {...fadeUp(0)}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/70 px-3.5 py-1 text-xs font-medium text-muted-foreground"
        >
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          <span>Precision price monitoring &amp; automated target alerts</span>
        </motion.div>

        <motion.h1
          {...fadeUp(0.08)}
          className="mx-auto max-w-4xl text-4xl font-bold tracking-tight text-balance text-foreground sm:text-6xl lg:text-7xl"
        >
          Stop overpaying.{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-200 bg-clip-text text-transparent">
            Buy at the exact drop.
          </span>
        </motion.h1>

        <motion.p
          {...fadeUp(0.16)}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
        >
          Paste any supported product URL. PriceDrop extracts live pricing, records
          verified historical ticks, and notifies you the moment your target price hits.
        </motion.p>

        <motion.div
          {...fadeUp(0.24)}
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
        >
          {isAuthenticated ? (
            <Button
              asChild
              size="lg"
              className="h-11 bg-emerald-500 px-6 text-emerald-950 hover:bg-emerald-400 font-semibold"
            >
              <Link href="/dashboard">
                Start Tracking
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={() => setShowAuthModal(true)}
              className="h-11 bg-emerald-500 px-6 text-emerald-950 hover:bg-emerald-400 font-semibold"
            >
              Start Tracking
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}

          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-11 border-border bg-secondary/60 px-6 text-foreground hover:bg-secondary"
          >
            <Link href="#workflow">
              Explore Features
              <ChevronDown className="ml-2 h-4 w-4 text-muted-foreground" />
            </Link>
          </Button>
        </motion.div>

        <HeroDashboardPreview />
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </section>
  );
}
