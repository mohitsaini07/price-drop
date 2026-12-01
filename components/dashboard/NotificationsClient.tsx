"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { markNotificationsRead } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils/price";
import type { NotificationRecord } from "@/lib/types";

interface NotificationsClientProps {
  notifications: NotificationRecord[];
}

export function NotificationsClient({
  notifications,
}: NotificationsClientProps) {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [marking, setMarking] = useState(false);

  const visible =
    filter === "unread"
      ? notifications.filter((n) => !n.is_read)
      : notifications;

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkAllRead = async () => {
    setMarking(true);
    const res = await markNotificationsRead();
    if (res.error) toast.error(res.error);
    else toast.success("All notifications marked as read.");
    setMarking(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Price-drop and target-price alert history with delivery status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={filter === "all" ? "secondary" : "ghost"}
            onClick={() => setFilter("all")}
          >
            All ({notifications.length})
          </Button>
          <Button
            size="sm"
            variant={filter === "unread" ? "secondary" : "ghost"}
            onClick={() => setFilter("unread")}
          >
            Unread ({unreadCount})
          </Button>
          {unreadCount > 0 && (
            <Button
              size="sm"
              variant="outline"
              disabled={marking}
              onClick={handleMarkAllRead}
            >
              {marking ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCheck className="mr-1.5 h-3.5 w-3.5" />
              )}
              Mark all read
            </Button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center">
          <Bell className="mx-auto h-8 w-8 text-muted-foreground/60" />
          <p className="mt-3 text-sm font-medium text-foreground">
            {filter === "unread"
              ? "No unread notifications"
              : "No notifications yet"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            You&apos;ll see alerts here whenever a tracked product drops in price.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((notif) => (
            <div
              key={notif.id}
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${
                notif.is_read
                  ? "border-border bg-card"
                  : "border-emerald-500/30 bg-emerald-950/15"
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="text-[11px] capitalize"
                  >
                    {notif.type.replace("_", " ")}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={`text-[11px] capitalize ${
                      notif.delivery_status === "sent"
                        ? "border-emerald-500/30 text-emerald-400"
                        : notif.delivery_status === "failed"
                          ? "border-rose-500/30 text-rose-400"
                          : "text-muted-foreground"
                    }`}
                  >
                    Email: {notif.delivery_status}
                  </Badge>
                  {!notif.is_read && (
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  )}
                </div>

                <Link
                  href={`/dashboard/products/${notif.product_id}`}
                  className="block text-sm font-semibold text-foreground hover:text-emerald-400 transition-colors"
                >
                  {notif.product?.name ?? "Tracked Product"}
                </Link>

                <p className="text-xs text-muted-foreground">
                  Price moved from{" "}
                  <span className="font-mono line-through">
                    {formatPrice(Number(notif.old_price), notif.currency)}
                  </span>{" "}
                  to{" "}
                  <span className="font-mono font-semibold text-emerald-400">
                    {formatPrice(Number(notif.new_price), notif.currency)}
                  </span>
                </p>
                {notif.error_message && (
                  <p className="text-[11px] text-rose-300">
                    {notif.error_message}
                  </p>
                )}
              </div>

              <div className="shrink-0 text-right font-mono text-xs text-muted-foreground">
                {new Date(notif.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
