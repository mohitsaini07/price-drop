"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, LogOut, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthModal from "@/components/AuthModal";
import { signOut } from "@/app/actions";
import type { UserProfileSummary } from "@/lib/utils/user";

interface NavbarProps {
  userProfile?: UserProfileSummary | null;
}

export function Navbar({ userProfile }: NavbarProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
            <Tag className="h-4 w-4" />
          </div>
          <span className="text-base font-semibold tracking-tight text-foreground">
            PriceDrop
          </span>
          <span className="hidden rounded-full border border-border bg-secondary px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:inline-block">
            2.0
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          <Link
            href="#workflow"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            How it works
          </Link>
          <Link
            href="#intelligence"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Intelligence
          </Link>
          <Link
            href="#features"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Features
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {userProfile ? (
            <>
              <div className="hidden items-center gap-2 rounded-full border border-border bg-secondary/60 py-1 pr-3 pl-1 sm:flex">
                {userProfile.avatarUrl ? (
                  <Image
                    src={userProfile.avatarUrl}
                    alt={userProfile.displayName}
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-semibold text-emerald-300">
                    {userProfile.initials}
                  </span>
                )}
                <span className="max-w-[140px] truncate text-xs font-medium text-foreground">
                  {userProfile.displayName}
                </span>
              </div>
              <Button
                asChild
                size="sm"
                className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400 font-medium"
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
                  className="text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="h-4 w-4 sm:mr-1.5" />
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
                className="text-muted-foreground hover:text-foreground"
              >
                Sign in
              </Button>
              <Button
                size="sm"
                onClick={() => setShowAuthModal(true)}
                className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400 font-medium"
              >
                Start Tracking
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </>
          )}
        </div>
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </header>
  );
}
