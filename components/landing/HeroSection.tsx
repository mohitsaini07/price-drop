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
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          aria-label="Stop overpaying. Buy at the right price."
          className="font-display mx-auto sm:max-w-5xl text-4xl font-bold leading-[1.12] tracking-[-0.045em] text-balance text-foreground sm:text-6xl lg:text-7xl"
        >
          <AnimatedLetters
            text="Stop overpaying."
            reducedMotion={reduceMotion}
            delay={0.05}
          />{" "}
          <br />
          <AnimatedLetters
            text="Buy at the right price."
            className="text-emerald-400"
            reducedMotion={reduceMotion}
            delay={0.62}
          />
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.45 }}
          aria-label="Paste any supported product URL. PriceDrop extracts live pricing, records verified historical ticks, and notifies you the moment your target price hits."
          className="mx-auto mt-5 px-6 sm:mt-7 sm:max-w-2xl text-pretty text-xs sm:leading-8 text-muted-foreground sm:text-base"
        >
          <AnimatedLetters
            text="Paste any supported product URL. PriceDrop extracts live pricing, records verified historical ticks, and notifies you the moment your target price hits."
            reducedMotion={reduceMotion}
            delay={0.55}
            stagger={0.008}
            yOffset={10}
            duration={0.35}
          />
        </motion.p>

        {/* CTA buttons */}
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {/* Primary CTA */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 22,
              delay: 0.82,
            }}
            whileHover={reduceMotion ? undefined : { y: -3, scale: 1.02 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            className="w-full sm:w-auto"
          >
            {isAuthenticated ? (
              <Button
                asChild
                size="lg"
                className="group relative h-12 w-max cursor-pointer overflow-hidden rounded-full bg-emerald-500 px-8 text-xs font-semibold text-emerald-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_30px_-6px_rgba(16,185,129,0.45)] transition-all duration-300 hover:bg-emerald-400 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_12px_36px_-6px_rgba(16,185,129,0.6)] sm:w-auto sm:text-sm"
              >
                <Link href="/dashboard">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                  />
                  <span className="relative flex items-center">
                    Start Tracking
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={() => setShowAuthModal(true)}
                className="group relative h-12 w-max cursor-pointer overflow-hidden rounded-full bg-emerald-500 px-8 text-xs font-semibold text-emerald-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_30px_-6px_rgba(16,185,129,0.45)] transition-all duration-300 hover:bg-emerald-400 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_12px_36px_-6px_rgba(16,185,129,0.6)] sm:w-auto sm:text-sm"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                />
                <span className="relative flex items-center">
                  Start Tracking
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </Button>
            )}
          </motion.div>

          {/* Secondary CTA */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 22,
              delay: 0.94,
            }}
            whileHover={reduceMotion ? undefined : { y: -2, scale: 1.015 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            className="w-full sm:w-auto"
          >
            <Button
              asChild
              size="lg"
              className="group h-12 w-max cursor-pointer rounded-full bg-secondary/50 text-xs text-foreground transition-all duration-300 hover:border-emerald-400/40 hover:bg-secondary/80 hover:shadow-[0_0_24px_-6px_rgba(16,185,129,0.25)] sm:w-auto sm:text-sm"
            >
              <Link href="#workflow">
                Explore Features
                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" />
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* Supporting microcopy */}
        <motion.div
          {...fadeUp(1.04)}
          className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground"
        >
          <TrendingDown className="h-3.5 w-3.5 text-emerald-400" />
          Track prices. Set targets. Buy at the right time.
        </motion.div>

        {/* Dashboard preview */}
        <div
          ref={previewRef}
          className="relative mx-auto mt-16 max-w-6xl [perspective:1600px] sm:mt-20"
        >
          <motion.div
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 56,
                    scale: 0.94,
                    rotateX: 10,
                  }
            }
            whileInView={
              reduceMotion
                ? undefined
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    rotateX: 0,
                  }
            }
            viewport={{
              once: true,
              amount: 0.12,
            }}
            transition={{
              duration: 1.05,
              delay: 0.15,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={
              reduceMotion
                ? undefined
                : {
                    y: previewScrollY,
                    scale: previewScrollScale,
                    transformOrigin: "50% 20%",
                  }
            }
            className="relative transform-gpu"
          >
            {/* Animated preview glow */}
            <motion.div
              className="pointer-events-none absolute -inset-12 -z-10 rounded-[40%] bg-emerald-500/10 blur-[100px]"
              animate={
                reduceMotion
                  ? undefined
                  : {
                      opacity: [0.45, 0.85, 0.45],
                      scale: [0.96, 1.06, 0.96],
                    }
              }
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Top laser highlight */}
            <div className="pointer-events-none absolute -top-px left-1/2 z-10 h-px w-1/2 -translate-x-1/2 overflow-hidden">
              <div className="h-full w-full bg-linear-to-r from-transparent via-emerald-400/70 to-transparent" />
              {!reduceMotion && (
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ["-100%", "200%"] }}
                  transition={{
                    duration: 3.4,
                    repeat: Infinity,
                    repeatDelay: 2.2,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-0 w-1/2 bg-linear-to-r from-transparent via-white/80 to-transparent"
                />
              )}
            </div>

            {/* Dashboard container */}
            <div className="relative overflow-hidden rounded-xl border border-white/10 bg-card/85 p-1.5 shadow-[0_32px_110px_-30px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:rounded-2xl sm:p-2">
              <HeroDashboardPreview />
            </div>

            {/* Bottom fade */}
            <div className="pointer-events-none absolute -bottom-12 left-0 right-0 h-32 bg-linear-to-t from-background via-background/60 to-transparent" />
          </motion.div>
        </div>
      </div>

      {/* Authentication */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </section>
  );
}
