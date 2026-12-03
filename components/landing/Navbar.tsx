
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Tag,
  X,
} from "lucide-react";

import AuthModal from "@/components/AuthModal";
import { signOut } from "@/app/actions";
import type { UserProfileSummary } from "@/lib/utils/user";

interface NavbarProps {
  userProfile?: UserProfileSummary | null;
}

const NAV_LINKS = [
  { id: "workflow", href: "#workflow", label: "How it works", number: "01" },
  { id: "intelligence", href: "#intelligence", label: "Intelligence", number: "02" },
  { id: "features", href: "#features", label: "Features", number: "03" },
] as const;

export function Navbar({ userProfile }: NavbarProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  const navShellRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = !!prefersReducedMotion;
  const animationDuration = reduceMotion ? 0 : 0.22;

  const highlightedLink = hoveredLink ?? activeSection;

  // Scroll-dependent header appearance
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Active navigation section
  useEffect(() => {
    const sections = NAV_LINKS.map((item) =>
      document.getElementById(item.id)
    ).filter((element): element is HTMLElement => element !== null);

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visibleEntries.length) {
          setActiveSection(visibleEntries[0].target.id);
        }
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  // Outside click and Escape handling
  useEffect(() => {
    if (!mobileMenuOpen && !profileMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      if (
        profileMenuOpen &&
        !profileMenuRef.current?.contains(target)
      ) {
        setProfileMenuOpen(false);
      }

      if (
        mobileMenuOpen &&
        !navShellRef.current?.contains(target)
      ) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen, profileMenuOpen]);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">

        {/* Full-width architectural header */}
        <div
          className={`border-b transition-all duration-300 ${
            scrolled
              ? "border-border/80 bg-background/95 shadow-[0_8px_35px_rgba(0,0,0,0.12)] backdrop-blur-2xl"
              : "border-white/[0.07] bg-background/70 backdrop-blur-xl"
          }`}
        >
          <div
            ref={navShellRef}
            className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
          >
            <nav
              aria-label="Main navigation"
              className="grid h-[76px] grid-cols-[1fr_auto_1fr] items-center"
            >

              {/* ---------------------------------
                  LEFT — BRAND
              --------------------------------- */}

              <Link
                href="/"
                onClick={closeMenus}
                aria-label="PriceDrop home"
                className="group flex w-fit items-center gap-2.5"
              >
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-400 transition-all duration-300 group-hover:border-emerald-400/40 group-hover:bg-emerald-400/[0.13]">
                  <Tag className="h-[17px] w-[17px] transition-transform duration-300 group-hover:-rotate-12" />
                </div>

                <div className="flex flex-col justify-center">
                  <span className="font-sans text-[17px] font-bold tracking-[-0.055em] text-foreground">
                    PriceDrop
                  </span>

                  <span className="mt-0.5 hidden font-mono text-[8px] tracking-[0.19em] text-muted-foreground sm:block">
                    PRICE INTELLIGENCE
                  </span>
                </div>
              </Link>

              {/* ---------------------------------
                  CENTER — DESKTOP NAVIGATION
              --------------------------------- */}

              <div
                className="hidden items-center gap-7 md:flex lg:gap-10"
                onMouseLeave={() => setHoveredLink(null)}
              >
                {NAV_LINKS.map((item) => {
                  const isActive = highlightedLink === item.id;

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      aria-current={
                        activeSection === item.id
                          ? "location"
                          : undefined
                      }
                      onMouseEnter={() => setHoveredLink(item.id)}
                      onFocus={() => setHoveredLink(item.id)}
                      onBlur={() => setHoveredLink(null)}
                      onClick={() => {
                        setActiveSection(item.id);
                        closeMenus();
                      }}
                      className={`group relative flex h-[76px] items-center gap-2 text-[12px] font-medium transition-colors duration-200 ${
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span
                        className={`font-mono text-[9px] transition-colors ${
                          isActive
                            ? "text-emerald-400"
                            : "text-muted-foreground/40"
                        }`}
                      >
                        {item.number}
                      </span>

                      {item.label}

                      {isActive && (
                        <motion.span
                          layoutId="price-drop-editorial-underline"
                          className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-emerald-400"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : {
                                  type: "spring",
                                  stiffness: 380,
                                  damping: 32,
                                }
                          }
                        />
                      )}
                    </Link>
                  );
                })}
              </div>

              {/* ---------------------------------
                  RIGHT — ACCOUNT ACTIONS
              --------------------------------- */}

              <div className="flex items-center justify-end gap-3">

                {userProfile ? (
                  /* Authenticated user */
                  <div ref={profileMenuRef} className="relative">

                    {/* Profile trigger */}
                    <button
                      type="button"
                      aria-label="Open profile menu"
                      aria-expanded={profileMenuOpen}
                      aria-controls="price-drop-profile-menu"
                      onClick={() => {
                        setProfileMenuOpen((previous) => !previous);
                        setMobileMenuOpen(false);
                      }}
                      className={`group flex items-center gap-2.5 rounded-lg border px-2 py-1.5 transition-all duration-200 sm:px-3 ${
                        profileMenuOpen
                          ? "border-emerald-400/30 bg-emerald-400/[0.06]"
                          : "border-transparent hover:border-border hover:bg-secondary/60"
                      }`}
                    >
                      {userProfile.avatarUrl ? (
                        <Image
                          src={userProfile.avatarUrl}
                          alt={userProfile.displayName}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-full object-cover ring-1 ring-border"
                        />
                      ) : (
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 font-mono text-[11px] font-semibold text-emerald-400">
                          {userProfile.initials}
                        </span>
                      )}

                      <span className="hidden max-w-[110px] truncate text-xs font-semibold text-foreground sm:block">
                        {userProfile.displayName}
                      </span>

                      <ChevronDown
                        className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${
                          profileMenuOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {/* Profile dropdown */}
                    <AnimatePresence>
                      {profileMenuOpen && (
                        <motion.div
                          id="price-drop-profile-menu"
                          initial={{
                            opacity: 0,
                            y: reduceMotion ? 0 : 8,
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                          }}
                          exit={{
                            opacity: 0,
                            y: reduceMotion ? 0 : 8,
                          }}
                          transition={{
                            duration: animationDuration,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="absolute right-0 top-[calc(100%+14px)] z-50 w-[min(280px,calc(100vw-32px))] border border-border bg-card p-2 shadow-[0_20px_60px_rgba(0,0,0,0.3)]"
                        >
                          {/* Account identity */}
                          <div className="flex items-center gap-3 border-b border-border px-3 py-4">
                            {userProfile.avatarUrl ? (
                              <Image
                                src={userProfile.avatarUrl}
                                alt={userProfile.displayName}
                                width={40}
                                height={40}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 font-mono text-sm font-semibold text-emerald-400">
                                {userProfile.initials}
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-foreground">
                                {userProfile.displayName}
                              </p>

                              <p className="mt-1 font-mono text-[9px] tracking-wider text-muted-foreground">
                                PERSONAL ACCOUNT
                              </p>
                            </div>
                          </div>

                          {/* Account actions */}
                          <div className="py-1.5">

                            <Link
                              href="/dashboard"
                              onClick={closeMenus}
                              className="group flex items-center gap-3 px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-emerald-400/[0.06] hover:text-foreground"
                            >
                              <LayoutDashboard className="h-[17px] w-[17px] text-muted-foreground transition-colors group-hover:text-emerald-400" />

                              <span className="flex-1 font-medium">
                                Dashboard
                              </span>

                              <ArrowUpRight className="h-3.5 w-3.5 opacity-40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400 group-hover:opacity-100" />
                            </Link>

                            <div className="mx-3 h-px bg-border" />

                            <form action={signOut}>
                              <button
                                type="submit"
                                className="group flex w-full items-center gap-3 px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-red-500/[0.06] hover:text-red-400"
                              >
                                <LogOut className="h-[17px] w-[17px] transition-colors group-hover:text-red-400" />

                                <span className="font-medium">
                                  Sign out
                                </span>
                              </button>
                            </form>
                          </div>

                          {/* Dropdown footer */}
                          <div className="border-t border-border px-3 py-2.5">
                            <p className="font-mono text-[8px] tracking-[0.15em] text-muted-foreground/60">
                              PRICEDROP / ACCOUNT
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  /* Unauthenticated user */
                  <>
                    <button
                      type="button"
                      onClick={() => setShowAuthModal(true)}
                      className="hidden text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
                    >
                      Sign in
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowAuthModal(true)}
                      className="group flex h-10 items-center gap-2 bg-emerald-400 px-4 text-xs font-semibold text-emerald-950 transition-all duration-300 hover:bg-emerald-300"
                    >
                      <span>Start tracking</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  </>
                )}

                {/* Mobile menu */}
                <button
                  type="button"
                  aria-label={
                    mobileMenuOpen
                      ? "Close navigation"
                      : "Open navigation"
                  }
                  aria-expanded={mobileMenuOpen}
                  aria-controls="price-drop-mobile-menu"
                  onClick={() => {
                    setMobileMenuOpen((previous) => !previous);
                    setProfileMenuOpen(false);
                  }}
                  className="flex h-10 w-10 items-center justify-center border border-border text-foreground transition-colors hover:border-emerald-400/30 hover:bg-emerald-400/[0.06] md:hidden"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={mobileMenuOpen ? "close" : "menu"}
                      initial={{
                        opacity: 0,
                        rotate: reduceMotion ? 0 : -45,
                      }}
                      animate={{
                        opacity: 1,
                        rotate: 0,
                      }}
                      exit={{
                        opacity: 0,
                        rotate: reduceMotion ? 0 : 45,
                      }}
                      transition={{
                        duration: animationDuration,
                      }}
                      className="flex"
                    >
                      {mobileMenuOpen ? (
                        <X className="h-[17px] w-[17px]" />
                      ) : (
                        <Menu className="h-[17px] w-[17px]" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>
            </nav>

            {/* ---------------------------------
                MOBILE NAVIGATION
            --------------------------------- */}

            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  id="price-drop-mobile-menu"
                  initial={{
                    opacity: 0,
                    height: 0,
                  }}
                  animate={{
                    opacity: 1,
                    height: "auto",
                  }}
                  exit={{
                    opacity: 0,
                    height: 0,
                  }}
                  transition={{
                    duration: animationDuration,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="absolute left-0 right-0 top-full z-40 overflow-hidden border-b border-border bg-background/98 shadow-[0_25px_45px_rgba(0,0,0,0.2)] backdrop-blur-2xl md:hidden"
                >
                  <div className="px-4 pb-5 pt-3 sm:px-6">

                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-mono text-[9px] tracking-[0.18em] text-muted-foreground">
                        EXPLORE PRICEDROP
                      </span>

                      <span className="font-mono text-[9px] text-emerald-400">
                        01 — 03
                      </span>
                    </div>

                    <nav
                      aria-label="Mobile navigation"
                      className="space-y-1"
                    >
                      {NAV_LINKS.map((item) => {
                        const isActive = activeSection === item.id;

                        return (
                          <Link
                            key={item.id}
                            href={item.href}
                            onClick={() => {
                              setActiveSection(item.id);
                              closeMenus();
                            }}
                            className={`group flex items-center justify-between border-b border-border/70 py-4 transition-colors ${
                              isActive
                                ? "text-emerald-400"
                                : "text-foreground hover:text-emerald-400"
                            }`}
                          >
                            <span className="flex items-center gap-4">
                              <span className="font-mono text-[10px] text-muted-foreground/50">
                                {item.number}
                              </span>

                              <span className="text-sm font-medium">
                                {item.label}
                              </span>
                            </span>

                            <ArrowUpRight className="h-4 w-4 text-muted-foreground/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400" />
                          </Link>
                        );
                      })}
                    </nav>

                    {!userProfile && (
                      <div className="mt-5 flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground">
                          Start tracking prices for free.
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            closeMenus();
                            setShowAuthModal(true);
                          }}
                          className="flex shrink-0 items-center gap-2 bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-300"
                        >
                          Get started
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    {userProfile && (
                      <div className="mt-5 flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                          <span className="truncate text-xs text-muted-foreground">
                            Signed in as {userProfile.displayName}
                          </span>
                        </div>

                        <span className="shrink-0 font-mono text-[8px] tracking-wider text-muted-foreground/50">
                          ACCOUNT
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Fixed header spacing */}
      <div className="h-[76px]" aria-hidden="true" />

      {/* Authentication modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </>
  );
}
