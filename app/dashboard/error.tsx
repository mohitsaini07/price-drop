"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-foreground">
        Unable to load dashboard view
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        {error.message || "A temporary error occurred while fetching your workspace data."}
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Button
          onClick={reset}
          size="sm"
          className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400 font-semibold"
        >
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
          Retry
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/dashboard">Back to Overview</Link>
        </Button>
      </div>
    </div>
  );
}
