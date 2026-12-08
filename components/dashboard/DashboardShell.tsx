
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
            <span className="block text-[15px] font-semibold tracking-[-0.04em] text-foreground">
              PriceDrop
            </span>
            <span className="mt-0.5 block text-[9px] font-medium uppercase tracking-[0.13em] text-muted-foreground">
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

      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3">
          {userProfile.avatarUrl ? (
            <Image
              src={userProfile.avatarUrl}
              alt={userProfile.displayName}
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15 text-xs font-semibold text-emerald-300">
              {userProfile.initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {userProfile.displayName}
            </p>
            <p className="text-[11px] text-muted-foreground">Personal Workspace</p>
          </div>
        </div>
        <form action={signOut} className="mt-3">
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="w-full justify-start px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <LogOut className="mr-2 h-3.5 w-3.5" />
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-sidebar lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-border bg-sidebar">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-muted-foreground">
              {NAV_ITEMS.find((i) => isActive(i.href))?.label ?? "Product Details"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <AddProductDialog />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
