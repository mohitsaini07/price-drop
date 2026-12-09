"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronDown, TrendingDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import AuthModal from "@/components/AuthModal";
import { HeroDashboardPreview } from "@/components/landing/HeroDashboardPreview";

interface HeroSectionProps {
  isAuthenticated: boolean;
}

function AnimatedLetters({
  text,
  className,
  reducedMotion,
  delay = 0,
  stagger = 0.035,
  yOffset = 22,
  duration = 0.45,
}: {
  text: string;
  className?: string;
  reducedMotion: boolean;
  delay?: number;
  stagger?: number;
  yOffset?: number;
  duration?: number;
}) {
  const words = text.split(" ");
  const wordEntries = words.map((word, wordIndex) => {
    const wordStart = words
      .slice(0, wordIndex)
      .reduce((acc, w) => acc + w.length + 1, 0);
    return { word, wordStart };
  });

  return (
    <span className={className} aria-hidden="true">
      {wordEntries.map(({ word, wordStart }, wordIndex) => (
        <span
          key={`${word}-${wordIndex}`}
          className="inline-block whitespace-nowrap"
        >
          {Array.from(word).map((char, index) => (
            <span
              key={`${char}-${index}`}
              className="inline-block align-baseline"
            >
              {reducedMotion ? (
                <span>{char}</span>
              ) : (
                <motion.span
                  initial={{ opacity: 0, y: yOffset }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: delay + (wordStart + index) * stagger,
                    duration,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              )}
            </span>
          ))}
          {wordIndex < wordEntries.length - 1 && <span>{"\u00A0"}</span>}
        </span>
      ))}
    </span>
  );
}

export function HeroSection({ isAuthenticated }: HeroSectionProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = !!prefersReducedMotion;
  const previewRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: previewRef,
    offset: ["start end", "end start"],
  });

  const previewScrollY = useTransform(scrollYProgress, [0, 0.5, 1], [18, 0, -18]);
  const previewScrollScale = useTransform(
    scrollYProgress,
    [0, 0.35, 1],
    [0.985, 1, 0.99]
  );

  const fadeUp = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.7,
            delay,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        };

  return (
    <section className="overflow-hidden border-b border-border bg-background pb-20 pt-24 sm:pt-28 md:pb-24 md:pt-32">

      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <motion.h1
          {...fadeUp(0)}
          className="font-display mx-auto max-w-5xl text-4xl font-bold leading-[1.12] tracking-[-0.045em] text-balance text-foreground sm:text-6xl lg:text-7xl"
        >
          Stop overpaying. <span className="text-emerald-400">Buy at the right price.</span>
        </motion.h1>

        {/* Description */}
        <motion.p
          {...fadeUp(0.55)}
          className="mx-auto mt-5 sm:mt-7 sm:max-w-2xl text-pretty text-sm leading-6 sm:leading-8 text-muted-foreground sm:text-base"
        >
          Paste any supported product URL. PriceDrop extracts live pricing,
          records verified historical ticks, and notifies you the moment your
          target price hits.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          {...fadeUp(0.7)}
          className="mt-9 flex items-center justify-center sm:flex-row flex-col gap-3"
        >
          {/* Primary CTA */}
          <motion.div
            whileHover={reduceMotion ? undefined : { y: -3 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="w-full sm:w-auto"
          >
            {isAuthenticated ? (
              <Button
                asChild
                size="lg"
                className="group h-12 w-full rounded-lg bg-emerald-500 px-8 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 sm:w-auto sm:text-base"
              >
                <Link href="/dashboard">
                  Start Tracking
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={() => setShowAuthModal(true)}
                className="group h-12 w-full rounded-lg bg-emerald-500 px-8 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 sm:w-auto sm:text-base"
              >
                Start Tracking
                <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            )}
          </motion.div>

          {/* Secondary CTA */}
          <motion.div
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="w-full sm:w-auto"
          >
            <Button
              asChild
              variant="outline"
              size="lg"
              className="group h-12 w-full rounded-lg border-border bg-secondary/50 px-7 text-sm text-foreground transition-colors hover:border-emerald-500/30 hover:bg-secondary sm:w-auto sm:text-base"
            >
              <Link href="#workflow">
                Explore Features
                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" />
              </Link>
            </Button>
          </motion.div>
        </motion.div>

        {/* Supporting microcopy */}
        <motion.div
          {...fadeUp(0.85)}
          className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground"
        >
          <TrendingDown className="h-3.5 w-3.5 text-emerald-400" />
          Track prices. Set targets. Buy at the right time.
        </motion.div>

        {/* Dashboard preview */}
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 45,
                  scale: 0.97,
                }
          }
          whileInView={
            reduceMotion
              ? undefined
              : {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }
          }
          viewport={{
            once: true,
            amount: 0.15,
          }}
          transition={{
            duration: 1,
            delay: 0.1,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative mx-auto mt-16 max-w-6xl sm:mt-20"
        >
          {/* Animated preview glow */}
          <motion.div
            className="pointer-events-none absolute -inset-12 -z-10 rounded-[40%] bg-emerald-500/8 blur-[100px]"
            animate={
              reduceMotion
                ? undefined
                : {
                    opacity: [0.45, 0.8, 0.45],
                    scale: [0.95, 1.08, 0.95],
                  }
            }
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Top highlight */}
          <div className="absolute -top-px left-1/2 z-10 h-px w-1/3 -translate-x-1/2 bg-linear-to-r from-transparent via-emerald-400/60 to-transparent" />

          {/* Dashboard container */}
          <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card/80 p-1.5 shadow-[0_30px_100px_-30px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:rounded-2xl sm:p-2">
            <HeroDashboardPreview />
          </div>

          {/* Bottom fade */}
          <div className="pointer-events-none absolute -bottom-12 left-0 right-0 h-32 bg-linear-to-t from-background via-background/60 to-transparent" />
        </motion.div>
      </div>

      {/* Authentication */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </section>
  );
}
