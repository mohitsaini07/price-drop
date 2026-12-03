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

const headlineContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const headlineLineVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.035,
      delayChildren: 0.06,
    },
  },
};

const letterVariants = {
  hidden: {
    opacity: 0,
    y: 28,
    rotateX: -65,
    filter: "blur(6px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    filter: "blur(0px)",
    transition: {
      type: "spring",
      stiffness: 180,
      damping: 19,
    },
  },
};

// Animates individual headline characters.

function AnimatedLetters({
  text,
  className,
  reducedMotion,
  delay = 0,
  gradient = false,
}: {
  text: string;
  className?: string;
  reducedMotion: boolean;
  delay?: number;
  gradient?: boolean;
}) {
  return (
    <span className={className} aria-hidden="true">
      {Array.from(text).map((char, index) => {
        const letter = char === " " ? "\u00A0" : char;

        const gradientStyle = gradient
          ? {
              backgroundImage:
                "linear-gradient(90deg, #34d399, #6ee7b7, #99f6e4)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }
          : undefined;

        return (
          <span
            key={`${char}-${index}`}
            className="inline-block align-baseline"
            style={{ whiteSpace: "pre" }}
          >
            {reducedMotion ? (
              <span style={gradientStyle}>{letter}</span>
            ) : (
              <motion.span
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: delay + index * 0.035,
                  duration: 0.5,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="inline-block"
                style={gradientStyle}
              >
                {letter}
              </motion.span>
            )}
          </span>
        );
      })}
    </span>
  );
}

export function HeroSection({ isAuthenticated }: HeroSectionProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = !!prefersReducedMotion;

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
    <section className="relative isolate overflow-hidden border-b border-border bg-background pt-24 pb-20 sm:pt-28 md:pt-32 md:pb-28">
      {/* Ambient background effects */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {/* Animated emerald glow */}
        <motion.div
          className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-emerald-500/[0.07] blur-[130px]"
          animate={
            reduceMotion
              ? undefined
              : {
                  scale: [1, 1.12, 1],
                  opacity: [0.5, 0.9, 0.5],
                }
          }
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Secondary ambient glow */}
        <div className="absolute -right-40 top-40 h-72 w-72 rounded-full bg-teal-500/[0.05] blur-[110px]" />

        {/* Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(128,128,128,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,0.035)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        {/* Letter-by-letter headline */}
        <motion.h1
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
          aria-label="Stop overpaying. Buy at the exact drop."
          className="font-display mx-auto max-w-5xl text-4xl font-bold leading-[1.12] tracking-[-0.045em] text-balance text-foreground sm:text-6xl lg:text-7xl"
        >
          <AnimatedLetters
            text="Stop overpaying."
            className="block"
            reducedMotion={reduceMotion}
            delay={0.05}
          />

          <AnimatedLetters
            text="Buy at the exact drop."
            className="block"
            reducedMotion={reduceMotion}
            delay={0.35}
            gradient
          />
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
                className="group h-12 w-3xl rounded-full bg-emerald-500 px-8 text-sm sm:text-base font-semibold text-emerald-950 shadow-[0_4px_30px_rgba(16,185,129,0.18)] transition-all duration-300 hover:bg-emerald-400 hover:shadow-[0_8px_40px_rgba(16,185,129,0.3)] sm:w-auto"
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
                className="group h-12 w-3xs rounded-full bg-emerald-500 px-8 text-sm sm:text-base font-semibold text-emerald-950 shadow-[0_4px_30px_rgba(16,185,129,0.18)] transition-all duration-300 hover:bg-emerald-400 hover:shadow-[0_8px_40px_rgba(16,185,129,0.3)] sm:w-auto"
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
              className="group h-12 w-max rounded-full border-border bg-secondary/50 px-7 text-sm sm:text-base text-foreground transition-all duration-300 hover:border-emerald-500/30 hover:bg-secondary hover:text-white sm:w-auto"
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
            className="pointer-events-none absolute -inset-12 -z-10 rounded-[40%] bg-emerald-500/[0.08] blur-[100px]"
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
          <div className="absolute -top-px left-1/2 z-10 h-px w-1/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />

          {/* Dashboard container */}
          <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card/80 p-1.5 shadow-[0_30px_100px_-30px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:rounded-2xl sm:p-2">
            <HeroDashboardPreview />
          </div>

          {/* Bottom fade */}
          <div className="pointer-events-none absolute -bottom-12 left-0 right-0 h-32 bg-gradient-to-t from-background via-background/60 to-transparent" />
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
