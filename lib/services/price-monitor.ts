import crypto from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { scrapeProduct } from "@/lib/firecrawl";
import { evaluateAndSendAlert } from "@/lib/services/alerts";
import type { Product } from "@/lib/types";

const MAX_CONSECUTIVE_FAILURES = 3;
const CONCURRENCY_LIMIT = 3;
const LOCK_DURATION_MS = 5 * 60 * 1000;

export interface SingleCheckOutcome {
  productId: string;
  success: boolean;
  priceChanged: boolean;
  alertSent: boolean;
  newPrice?: number;
  error?: string;
}

async function scrapeWithRetry(url: string) {
  try {
    return await scrapeProduct(url);
  } catch (firstErr) {
    const message = firstErr instanceof Error ? firstErr.message : "";
    // Retry once on transient timeout/network issues
    if (message.includes("timed out") || message.includes("fetch") || message.includes("5")) {
      return await scrapeProduct(url);
    }
    throw firstErr;
  }
}

export async function checkSingleProductPrice(
  adminClient: SupabaseClient,
  product: Product,
  runId: string = crypto.randomUUID()
): Promise<SingleCheckOutcome> {
  const startedAt = Date.now();
  const nowIso = new Date().toISOString();

  try {
    const scraped = await scrapeWithRetry(product.url);
    const newPrice = scraped.currentPrice;
    const oldPrice = Number(product.current_price);
    const priceChanged = oldPrice !== newPrice;

    const prevLowest = product.lowest_price !== null ? Number(product.lowest_price) : oldPrice;
    const prevHighest = product.highest_price !== null ? Number(product.highest_price) : oldPrice;

    const updatedLowest = Math.min(prevLowest, newPrice);
    const updatedHighest = Math.max(prevHighest, newPrice);
    const nextStatus = scraped.availability === "out_of_stock" ? "unavailable" : "active";

    const { data: updatedProduct, error: updateError } = await adminClient
      .from("products")
      .update({
        name: scraped.productName || product.name,
        image_url: scraped.productImageUrl || product.image_url,
        currency: scraped.currencyCode || product.currency,
        current_price: newPrice,
        previous_price: priceChanged ? oldPrice : product.previous_price,
        original_price: scraped.originalPrice ?? product.original_price ?? newPrice,
        lowest_price: updatedLowest,
        highest_price: updatedHighest,
        availability: scraped.availability,
        tracking_status: nextStatus,
        consecutive_failures: 0,
        last_error: null,
        last_checked_at: nowIso,
        last_successful_check_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", product.id)
      .select("*")
      .single<Product>();

    if (updateError) {
      throw new Error(updateError.message);
    }

    if (priceChanged) {
      await adminClient.from("price_history").insert({
        product_id: product.id,
        price: newPrice,
        currency: scraped.currencyCode || product.currency,
        checked_at: nowIso,
      });
    }

    await adminClient.from("price_check_logs").insert({
      product_id: product.id,
      run_id: runId,
      status: "success",
      extracted_price: newPrice,
      duration_ms: Date.now() - startedAt,
      checked_at: nowIso,
    });

    let alertSent = false;
    if (updatedProduct) {
      const alertOutcome = await evaluateAndSendAlert({
        adminClient,
        product: updatedProduct,
        oldPrice,
        newPrice,
        previousLowest: prevLowest,
      });
      alertSent = alertOutcome.sent;
    }

    return {
      productId: product.id,
      success: true,
      priceChanged,
      alertSent,
      newPrice,
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown scrape failure";
    const nextFailures = (product.consecutive_failures ?? 0) + 1;
    const nextStatus = nextFailures >= MAX_CONSECUTIVE_FAILURES ? "error" : product.tracking_status;

    await adminClient
      .from("products")
      .update({
        consecutive_failures: nextFailures,
        tracking_status: nextStatus,
        last_error: errorMessage.slice(0, 500),
        last_checked_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", product.id);

    await adminClient.from("price_check_logs").insert({
      product_id: product.id,
      run_id: runId,
      status: "failed",
      error_message: errorMessage.slice(0, 500),
      duration_ms: Date.now() - startedAt,
      checked_at: nowIso,
    });

    return {
      productId: product.id,
      success: false,
      priceChanged: false,
      alertSent: false,
      error: errorMessage,
    };
  }
}

export interface CronRunSummary {
  runId: string;
  locked: boolean;
  total: number;
  updated: number;
  failed: number;
  priceChanges: number;
  alertsSent: number;
}

export async function runScheduledPriceChecks(
  adminClient: SupabaseClient
): Promise<CronRunSummary> {
  const runId = crypto.randomUUID();
  const now = new Date();
  const lockUntil = new Date(now.getTime() + LOCK_DURATION_MS).toISOString();

  // Check for active lock to prevent overlapping cron jobs
  const { data: existingLock } = await adminClient
    .from("cron_locks")
    .select("locked_until")
    .eq("job_name", "check-prices")
    .maybeSingle();

  if (existingLock && new Date(existingLock.locked_until) > now) {
    return {
      runId,
      locked: true,
      total: 0,
      updated: 0,
      failed: 0,
      priceChanges: 0,
      alertsSent: 0,
    };
  }

  await adminClient.from("cron_locks").upsert(
    {
      job_name: "check-prices",
      locked_until: lockUntil,
      locked_by: runId,
      updated_at: now.toISOString(),
    },
    { onConflict: "job_name" }
  );

  try {
    const staleCutoff = new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString();
    const { data: products, error } = await adminClient
      .from("products")
      .select("*")
      .in("tracking_status", ["active", "error"])
      .or(`last_checked_at.is.null,last_checked_at.lt.${staleCutoff}`)
      .order("last_checked_at", { ascending: true, nullsFirst: true })
      .limit(50);

    if (error || !products) {
      throw new Error(error?.message ?? "Failed to fetch products for price check.");
    }

    const summary: CronRunSummary = {
      runId,
      locked: false,
      total: products.length,
      updated: 0,
      failed: 0,
      priceChanges: 0,
      alertsSent: 0,
    };

    for (let i = 0; i < products.length; i += CONCURRENCY_LIMIT) {
      const batch = products.slice(i, i + CONCURRENCY_LIMIT) as Product[];
      const outcomes = await Promise.all(
        batch.map((product) => checkSingleProductPrice(adminClient, product, runId))
      );

      for (const outcome of outcomes) {
        if (outcome.success) {
          summary.updated++;
          if (outcome.priceChanged) summary.priceChanges++;
          if (outcome.alertSent) summary.alertsSent++;
        } else {
          summary.failed++;
        }
      }
    }

    return summary;
  } finally {
    await adminClient
      .from("cron_locks")
      .update({ locked_until: new Date().toISOString() })
      .eq("job_name", "check-prices")
      .eq("locked_by", runId);
  }
}
