import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-secondary text-muted-foreground">
          <SearchX className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold tracking-tight">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page or tracked product you&apos;re looking for doesn&apos;t exist or was removed.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild size="sm" variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              Home
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400 font-semibold"
          >
            <Link href="/dashboard">Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
