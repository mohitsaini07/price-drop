
"use client";

import { useState } from "react";
import { Loader2, ShieldCheck, Tag } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { createClient } from "@/utils/supabase/client";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  nextPath?: string;
}

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="h-[18px] w-[18px] shrink-0"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.42 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.14-3.09-.4-4.55H24v9.02h12.91c-.58 2.96-2.26 5.46-4.78 7.15l7.35 5.7c4.29-3.96 7.5-10.06 7.5-17.32Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.98 23.98 0 0 0 0 21.56l7.98-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.9-5.78l-7.77-6.05c-2.16 1.45-4.92 2.33-8.13 2.33-6.26 0-11.58-4.22-13.46-9.94l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}

export default function AuthModal({
  isOpen,
  onClose,
  nextPath = "/dashboard",
}: AuthModalProps) {
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const supabase = createClient();

      // Only allow redirects to the current application origin.
      const destination = new URL(nextPath, window.location.origin);

      const safeNextPath =
        destination.origin === window.location.origin
          ? `${destination.pathname}${destination.search}${destination.hash}`
          : "/dashboard";

      const callbackUrl = new URL(
        "/auth/callback",
        window.location.origin
      );

      callbackUrl.searchParams.set("next", safeNextPath);

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: callbackUrl.toString(),
        },
      });

      if (error) {
        toast.error(error.message || "Unable to start Google sign-in.");
        setLoading(false);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="w-[calc(100%-32px)] max-w-[410px] overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-2xl">

        {/* Main content */}
        <div className="px-6 pb-6 pt-8 sm:px-8 sm:pt-9">

          {/* Brand */}
          <div className="mb-8 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white">
              <Tag className="h-[17px] w-[17px]" strokeWidth={2.2} />
            </div>

            <span className="text-[16px] font-semibold tracking-[-0.045em] text-foreground">
              PriceDrop
            </span>
          </div>

          {/* Heading */}
          <DialogHeader className="space-y-2 text-left">
            <DialogTitle className="text-[25px] font-semibold tracking-[-0.05em] text-foreground">
              Welcome to PriceDrop.
            </DialogTitle>

            <DialogDescription className="max-w-[310px] text-[13px] leading-6 text-muted-foreground">
              Track prices, understand market trends, and know when it's the
              right time to buy.
            </DialogDescription>
          </DialogHeader>

          {/* Sign in */}
          <div className="mt-8">
            <Button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              variant="outline"
              className="h-12 w-full gap-3 rounded-xl border-border bg-background text-[13px] font-semibold text-foreground shadow-none transition-all hover:border-emerald-500/30 hover:bg-secondary active:scale-[0.99] disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-[18px] w-[18px] animate-spin text-emerald-400" />
                  Redirecting to Google...
                </>
              ) : (
                <>
                  <GoogleIcon />
                  Continue with Google
                </>
              )}
            </Button>

            <p className="mt-4 text-center text-[11px] leading-5 text-muted-foreground">
              One account. Your entire shopping watchlist.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-2 border-t border-border bg-secondary/20 px-5 py-4">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <p className="text-[10px] text-muted-foreground">
            Secure authentication powered by Google and Supabase.
          </p>
        </div>

      </DialogContent>
    </Dialog>
  );
}
