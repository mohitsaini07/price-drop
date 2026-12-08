
"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Check, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { updateNotificationPreferences } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type {
  DigestFrequency,
  NotificationPreferences,
} from "@/lib/types";
import type { UserProfileSummary } from "@/lib/utils/user";

interface SettingsClientProps {
  userProfile: UserProfileSummary;
  preferences: NotificationPreferences;
}

export function SettingsClient({ userProfile, preferences }: SettingsClientProps) {
  const [emailEnabled, setEmailEnabled] = useState(preferences.email_enabled);
  const [notifyAnyDrop, setNotifyAnyDrop] = useState(
    preferences.notify_on_any_drop
  );
  const [notifyTarget, setNotifyTarget] = useState(
    preferences.notify_on_target_price
  );
  const [minDropPct, setMinDropPct] = useState(
    String(preferences.min_drop_percentage)
  );
  const [digestFreq, setDigestFreq] = useState<DigestFrequency>(
    preferences.digest_frequency
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const pct = Number(minDropPct);
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      toast.error("Minimum drop percentage must be between 0 and 100.");
      setSaving(false);
      return;
    }

    const res = await updateNotificationPreferences({
      email_enabled: emailEnabled,
      notify_on_any_drop: notifyAnyDrop,
      notify_on_target_price: notifyTarget,
      min_drop_percentage: pct,
      digest_frequency: digestFreq,
    });

    if (res.error) toast.error(res.error);
    else toast.success(res.message ?? "Preferences saved.");
    setSaving(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account and price-drop notification preferences.
        </p>
      </div>

      {/* Account Card */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-3.5">
          {userProfile.avatarUrl ? (
            <Image
              src={userProfile.avatarUrl}
              alt={userProfile.displayName}
              width={44}
              height={44}
              className="h-11 w-11 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-sm font-semibold text-emerald-400">
              {userProfile.initials}
            </div>
          )}
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {userProfile.displayName}
            </h2>
            <p className="text-xs text-muted-foreground">
              Authenticated via Google OAuth
            </p>
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Account Name
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {userProfile.displayName}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-secondary/40 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Data Isolation
            </p>
            <p className="mt-1 text-sm font-medium text-emerald-400">
              Row Level Security Active
            </p>
          </div>
        </div>
      </div>

      {/* Notification Preferences Form */}
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-border bg-card p-6"
      >
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Notification Preferences
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Control when and how PriceDrop delivers email alerts.
          </p>
        </div>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-foreground">
                Enable Email Notifications
              </p>
              <p className="text-xs text-muted-foreground">
                Master toggle for all email alerts
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailEnabled}
              onChange={(e) => setEmailEnabled(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-foreground">
                Notify on Any Price Drop
              </p>
              <p className="text-xs text-muted-foreground">
                Send alerts whenever a tracked item drops by at least the minimum percentage
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyAnyDrop}
              onChange={(e) => setNotifyAnyDrop(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-foreground">
                Notify on Target Price Hit
              </p>
              <p className="text-xs text-muted-foreground">
                Send high-priority alert when a product reaches your target price
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyTarget}
              onChange={(e) => setNotifyTarget(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="min-drop-pct"
              className="text-xs font-medium text-muted-foreground"
            >
              Minimum Drop Percentage (%)
            </label>
            <Input
              id="min-drop-pct"
              type="number"
              step="0.5"
              min="0"
              max="100"
              value={minDropPct}
              onChange={(e) => setMinDropPct(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="digest-freq"
              className="text-xs font-medium text-muted-foreground"
            >
              Delivery Frequency
            </label>
            <select
              id="digest-freq"
              value={digestFreq}
              onChange={(e) => setDigestFreq(e.target.value as DigestFrequency)}
              className="h-9 w-full rounded-md border border-border bg-secondary px-3 text-sm text-foreground"
            >
              <option value="instant">Instant (As detected)</option>
              <option value="daily">Daily Summary</option>
              <option value="off">Muted (In-app only)</option>
            </select>
          </div>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={saving}
            className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400 font-semibold"
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Preferences
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
