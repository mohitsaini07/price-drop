"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Plus, Link2, Target } from "lucide-react";
import { toast } from "sonner";
import { addProduct } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface AddProductDialogProps {
  triggerLabel?: string;
  triggerVariant?: "default" | "outline" | "secondary" | "ghost";
}

export function AddProductDialog({
  triggerLabel = "Track Product",
  triggerVariant = "default",
}: AddProductDialogProps) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [duplicateId, setDuplicateId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setDuplicateId(null);

    const formData = new FormData();
    formData.append("url", url);
    if (targetPrice.trim()) {
      formData.append("targetPrice", targetPrice.trim());
    }

    const result = await addProduct(formData);

    if (result.error) {
      toast.error(result.error);
      if (result.duplicate && result.existingProductId) {
        setDuplicateId(result.existingProductId);
      }
    } else {
      toast.success(result.message ?? "Product added to tracking.");
      setUrl("");
      setTargetPrice("");
      setOpen(false);
    }

    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant={triggerVariant}
          size="sm"
          className={
            triggerVariant === "default"
              ? "bg-emerald-500 text-emerald-950 hover:bg-emerald-400 font-semibold"
              : undefined
          }
        >
          <Plus className="mr-1.5 h-4 w-4" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="border-border bg-card sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Track a new product</DialogTitle>
          <DialogDescription>
            Paste any supported e-commerce product URL. We&apos;ll extract the live
            price, image, and start monitoring changes.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-2 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="product-url-input"
              className="text-xs font-medium text-muted-foreground"
            >
              Product URL
            </label>
            <div className="relative">
              <Link2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="product-url-input"
                type="url"
                required
                disabled={loading}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.amazon.com/dp/..."
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="target-price-input"
              className="text-xs font-medium text-muted-foreground"
            >
              Target Price (optional)
            </label>
            <div className="relative">
              <Target className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="target-price-input"
                type="number"
                step="0.01"
                min="0"
                disabled={loading}
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                placeholder="e.g. 249.00"
                className="pl-9 font-mono"
              />
            </div>
          </div>

          {duplicateId && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              This item is already in your workspace.{" "}
              <Link
                href={`/dashboard/products/${duplicateId}`}
                onClick={() => setOpen(false)}
                className="font-semibold underline hover:text-white"
              >
                View existing product
              </Link>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              disabled={loading}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400 font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Extracting...
                </>
              ) : (
                "Start Tracking"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
