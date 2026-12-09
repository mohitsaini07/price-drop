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

interface FormValues {
  emailEnabled: boolean;
  notifyAnyDrop: boolean;
  notifyTarget: boolean;
  minDropPct: string;
  digestFreq: DigestFrequency;
}

function SettingSwitch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`group relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-50 ${
        checked
          ? "border-emerald-500/40 bg-emerald-500/20"
          : "border-border bg-secondary hover:border-white/20"
      }`}
    >
      <span
        className={`absolute left-[3px] h-4 w-4 rounded-full shadow-sm transition-all duration-200 ${
          checked
            ? "translate-x-[19px] bg-emerald-400"
            : "translate-x-0 bg-zinc-400"
        }`}
      />
    </button>
  );
}

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-3">
      <h2 className="text-sm font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function PreferenceRow({
  title,
  description,
  checked,
  onChange,
  disabled,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-5 px-5 py-4 sm:px-6 sm:py-[18px]">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-foreground">
          {title}
        </p>
        <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <SettingSwitch
        checked={checked}
        onChange={onChange}
        label={title}
        disabled={disabled}
      />
    </div>
  );
}

export function SettingsClient({
  userProfile,
  preferences,
}: SettingsClientProps) {
  const initialValues: FormValues = {
    emailEnabled: preferences.email_enabled,
    notifyAnyDrop: preferences.notify_on_any_drop,
    notifyTarget: preferences.notify_on_target_price,
    minDropPct: String(preferences.min_drop_percentage),
    digestFreq: preferences.digest_frequency,
  };

  const [values, setValues] = useState<FormValues>(initialValues);
  const [savedValues, setSavedValues] =
    useState<FormValues>(initialValues);

  const [saving, setSaving] = useState(false);

  const hasChanges =
    values.emailEnabled !== savedValues.emailEnabled ||
    values.notifyAnyDrop !== savedValues.notifyAnyDrop ||
    values.notifyTarget !== savedValues.notifyTarget ||
    values.minDropPct !== savedValues.minDropPct ||
    values.digestFreq !== savedValues.digestFreq;

  function updateValue<K extends keyof FormValues>(
    key: K,
    value: FormValues[K]
  ) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedPercentage = values.minDropPct.trim();
    const percentage = Number(trimmedPercentage);

    if (
      trimmedPercentage === "" ||
      !Number.isFinite(percentage) ||
      percentage < 0 ||
      percentage > 100
    ) {
      toast.error("Enter a valid percentage between 0 and 100.");
      return;
    }

    setSaving(true);

    try {
      const result = await updateNotificationPreferences({
        email_enabled: values.emailEnabled,
        notify_on_any_drop: values.notifyAnyDrop,
        notify_on_target_price: values.notifyTarget,
        min_drop_percentage: percentage,
        digest_frequency: values.digestFreq,
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      setSavedValues({ ...values });
      toast.success(result.message ?? "Settings saved successfully.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="w-full pb-12 sm:px-10">
      {/* Page heading */}
      <header className="border-b border-border pb-7">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-px w-6 bg-emerald-400" />
          <span className="font-mono text-[9px] font-medium tracking-[0.2em] text-emerald-400">
            YOUR WORKSPACE / SETTINGS
          </span>
        </div>

        <h1 className="font-display text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
          Settings<span className="text-emerald-400">.</span>
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Manage your account and customize your notification preferences.
        </p>
      </header>

      <form onSubmit={handleSave} className="mt-8 space-y-8">
        {/* Account */}
        <section>
          <SectionHeader
            title="Account"
            description="Your personal account information."
          />

          <div className="rounded-2xl border border-border bg-card">
            <div className="flex flex-wrap items-center gap-4 p-5 sm:p-6">
              {userProfile.avatarUrl ? (
                <Image
                  src={userProfile.avatarUrl}
                  alt={userProfile.displayName}
                  width={48}
                  height={48}
                  className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-sm font-semibold text-emerald-400">
                  {userProfile.initials}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {userProfile.displayName}
                </p>
                <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                  {userProfile.email || "Signed in with Google"}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
                <Check className="h-3 w-3 text-emerald-400" />
                Google Connected
              </span>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section>
          <SectionHeader
            title="Notifications"
            description="Choose which updates you want to receive."
          />

          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            {/* Master email setting */}
            <div className="flex items-center justify-between gap-5 border-b border-border px-5 py-5 sm:px-6">
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-foreground">
                  Email notifications
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Enable or pause all PriceDrop email alerts.
                </p>
              </div>

              <SettingSwitch
                checked={values.emailEnabled}
                onChange={(value) => updateValue("emailEnabled", value)}
                label="Enable email notifications"
                disabled={saving}
              />
            </div>

            {/* Notification types */}
            <div className="border-b border-border bg-secondary/20 px-5 py-3 sm:px-6">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Alert types
              </p>
            </div>

            <div
              className={`divide-y divide-border transition-opacity duration-200 ${
                values.emailEnabled ? "" : "opacity-50"
              }`}
            >
              <PreferenceRow
                title="Price drops"
                description="Get notified when a tracked product drops by your configured minimum percentage."
                checked={values.notifyAnyDrop}
                onChange={(value) => updateValue("notifyAnyDrop", value)}
                disabled={saving || !values.emailEnabled}
              />

              <PreferenceRow
                title="Target price reached"
                description="Get notified when a product reaches or falls below your target price."
                checked={values.notifyTarget}
                onChange={(value) => updateValue("notifyTarget", value)}
                disabled={saving || !values.emailEnabled}
              />
            </div>
          </div>
        </section>

        {/* Delivery preferences */}
        <section>
          <SectionHeader
            title="Delivery preferences"
            description="Configure your alert threshold and email frequency."
          />

          <div className="rounded-2xl border border-border bg-card">
            <div className="grid gap-6 p-5 sm:grid-cols-2 sm:gap-8 sm:p-6">

              <div className="min-w-0 space-y-2">
                <label
                  htmlFor="min-drop-pct"
                  className="block text-[13px] font-medium text-foreground"
                >
                  Minimum price drop
                </label>

                <div className="relative">
                  <Input
                    id="min-drop-pct"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="100"
                    step="0.5"
                    value={values.minDropPct}
                    disabled={saving}
                    onChange={(event) =>
                      updateValue("minDropPct", event.target.value)
                    }
                    className="h-10 bg-background pr-10 font-mono text-sm"
                    aria-describedby="drop-description"
                  />

                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    %
                  </span>
                </div>

                <p
                  id="drop-description"
                  className="text-[11px] leading-relaxed text-muted-foreground"
                >
                  Minimum decrease required to trigger a price drop alert.
                </p>
              </div>

              <div className="min-w-0 space-y-2">
                <label
                  htmlFor="digest-freq"
                  className="block text-[13px] font-medium text-foreground"
                >
                  Email frequency
                </label>

                <select
                  id="digest-freq"
                  value={values.digestFreq}
                  disabled={saving}
                  onChange={(event) =>
                    updateValue(
                      "digestFreq",
                      event.target.value as DigestFrequency
                    )
                  }
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="instant">Instant</option>
                  <option value="daily">Daily summary</option>
                  <option value="off">Muted (In-app only)</option>
                </select>

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Choose how frequently you receive email notifications.
                </p>
              </div>
            </div>

            <div className="border-t border-border px-5 py-3.5 sm:px-6">
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Your notification preferences apply to future alerts. Existing
                in-app notification history will remain available.
              </p>
            </div>
          </div>
        </section>

        {/* Save bar */}
        <footer className="flex flex-col-reverse gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
            {hasChanges ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Unsaved changes
              </>
            ) : (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                All changes saved
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {hasChanges && (
              <Button
                type="button"
                variant="ghost"
                disabled={saving}
                onClick={() => setValues({ ...savedValues })}
                className="h-10 cursor-pointer rounded-xl px-4 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                Discard
              </Button>
            )}

            <Button
              type="submit"
              disabled={saving || !hasChanges}
              className="h-10 cursor-pointer rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-emerald-950 shadow-none transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save changes
                </>
              )}
            </Button>
          </div>
        </footer>

      </form>
    </main>
  );
}
