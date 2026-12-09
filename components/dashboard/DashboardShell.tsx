
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  ChevronRight,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Package,
  Settings,
  Tag,
  X,
} from "lucide-react";

import { signOut } from "@/app/actions";
import { AddProductDialog } from "@/components/dashboard/AddProductDialog";
import type { UserProfileSummary } from "@/lib/utils/user";

interface DashboardShellProps {
  userProfile: UserProfileSummary;
  unreadCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/products", label: "My Products", icon: Package },
  { href: "/dashboard/history", label: "Price History", icon: LineChart },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  userProfile,
  unreadCount,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === href;
    return pathname.startsWith(href);
  };

  const currentPage =
    NAV_ITEMS.find((item) => isActive(item.href))?.label ?? "Product details";

  const navContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-sidebar-border px-5">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm shadow-emerald-500/20 transition-transform group-hover:scale-[1.04]">
            <Tag className="h-[17px] w-[17px]" strokeWidth={2.2} />
          </div>
          <div>
            <span className="font-display block text-[15px] font-semibold tracking-[-0.03em] text-foreground">
              PriceDrop
            </span>
            <span className="mt-0.5 block font-mono text-[9px] font-medium uppercase tracking-[0.13em] text-muted-foreground">
              Shopping intelligence
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3 py-7">
        <p className="mb-3 px-3 text-[9px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/70">
          Workspace
        </p>

        <nav className="space-y-1" aria-label="Dashboard navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`group relative flex min-h-10 items-center justify-between rounded-lg px-3 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-emerald-500/[0.09] text-emerald-400"
                    : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-[17px] w-[17px] transition-colors ${
                      active
                        ? "text-emerald-400"
                        : "text-muted-foreground group-hover:text-foreground"
                    }`}
                    strokeWidth={active ? 2 : 1.7}
                  />
                  {item.label}
                </span>

                {item.href === "/dashboard/notifications" &&
                  unreadCount > 0 && (
                    <span className="flex min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}

                {active && (
                  <span className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full bg-emerald-400" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Account section */}
      <div className="border-t border-sidebar-border p-4">
        <Link
          href="/dashboard/settings"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3 rounded-xl border border-transparent bg-secondary/40 p-3 transition-colors hover:border-border hover:bg-secondary/70"
        >
          {userProfile.avatarUrl ? (
            <Image
              src={userProfile.avatarUrl}
              alt={userProfile.displayName}
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-semibold text-emerald-400">
              {userProfile.initials}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-foreground">
              {userProfile.displayName}
            </p>
            <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
              {userProfile.email || "Personal workspace"}
            </p>
          </div>

          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400" />
        </Link>

        <form action={signOut} className="mt-3">
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-rose-500/[0.07] hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.8} />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[252px] border-r border-sidebar-border bg-sidebar lg:block">
        {navContent}
      </aside>

      {/* Mobile navigation */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
          />

          <aside className="absolute inset-y-0 left-0 w-[min(86vw,290px)] border-r border-sidebar-border bg-sidebar shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main application */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-63">
        {/* Top navigation */}
        <header className="sticky top-0 z-30 flex h-18 shrink-0 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-xs">
              <span className="hidden text-muted-foreground sm:inline">
                Workspace
              </span>
              <ChevronRight className="hidden h-3 w-3 text-muted-foreground/50 sm:block" />
              <span className="truncate font-semibold text-foreground">
                {currentPage}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href="/dashboard/notifications"
              aria-label={
                unreadCount > 0
                  ? `${unreadCount} unread notifications`
                  : "Notifications"
              }
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-emerald-500/30 hover:text-foreground"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 font-mono text-[9px] font-bold text-emerald-950">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
            <AddProductDialog />
          </div>
        </header>

        {/* Page content */}
        <div className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9">
          <div className="mx-auto w-full max-w-[1440px]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
