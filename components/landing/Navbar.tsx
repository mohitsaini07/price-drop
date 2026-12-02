"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, LogOut, Tag, Menu, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthModal from "@/components/AuthModal";
import { signOut } from "@/app/actions";

interface NavbarProps {
  userEmail?: string | null;
}

const navLinks = [
  { href: "#workflow", label: "How it works" },
  { href: "#intelligence", label: "Intelligence" },
  { href: "#features", label: "Features" },
];

export function Navbar({ userEmail }: NavbarProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-3 sm:pt-4 pointer-events-none font-ibm">
        <div
          className={`pointer-events-auto flex w-full max-w-5xl items-center justify-between rounded-full border px-3.5 py-2.5 transition-all duration-300 ${
            scrolled
              ? "border-white/15 bg-zinc-950/80 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl"
              : "border-white/10 bg-zinc-950/55 shadow-[0_4px_20px_rgba(0,0,0,0.2)] backdrop-blur-md"
          }`}
        >
          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-xl px-1.5 py-1 transition-colors hover:bg-white/4"
          >
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-gradient-to-b from-emerald-400/20 to-emerald-500/5 text-emerald-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-200 group-hover:scale-105">
              <Tag className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
                PriceDrop
              </span>
              <span className="hidden items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium tracking-wider text-emerald-300 sm:inline-flex">
                <Sparkles className="h-2.5 w-2.5" />
                2.0
              </span>
            </div>
          </Link>

          {/* Center Segmented Navigation Pill */}
          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Primary"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-6 py-3 text-xs font-medium text-muted-foreground transition-all duration-200 hover:bg-white/[0.08] hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {userEmail ? (
              <>
                <Button
                  asChild
                  size="sm"
                  className="h-8 rounded-xl bg-emerald-500 px-3.5 text-xs font-semibold text-emerald-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_20px_rgba(16,185,129,0.25)] transition-all hover:bg-emerald-400"
                >
                  <Link href="/dashboard">
                    Dashboard
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                </Button>
                <form action={signOut}>
                  <Button
                    type="submit"
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-xl px-2.5 text-xs text-muted-foreground hover:bg-white/6 hover:text-foreground"
                  >
                    <LogOut className="h-3.5 w-3.5 sm:mr-1.5" />
                    <span className="hidden sm:inline">Sign out</span>
                  </Button>
                </form>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAuthModal(true)}
                  className="hidden h-8 cursor-pointer rounded-full px-6 py-5 text-xs font-medium text-muted-foreground hover:bg-white/[0.06] hover:text-foreground sm:inline-flex"
                >
                  Sign in
                </Button>
                <Button
                  size="sm"
                  onClick={() => setShowAuthModal(true)}
                  className="h-8 rounded-full py-5 px-6 cursor-pointer bg-emerald-500 text-xs font-semibold text-emerald-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_20px_rgba(16,185,129,0.25)] transition-all hover:bg-emerald-400"
                >
                  Start Tracking
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-4 top-20 z-40 rounded-2xl border border-white/15 bg-zinc-950/95 p-4 shadow-2xl backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Primary">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {!userEmail && (
            <div className="mt-3 border-t border-white/10 pt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowAuthModal(true);
                }}
                className="w-full justify-center rounded-xl border border-white/10 bg-white/[0.03] text-xs font-medium text-foreground hover:bg-white/[0.08]"
              >
                Sign in to your account
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Spacer for fixed header */}
      <div className="h-20" aria-hidden="true" />
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </>
  );
}
