"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { scrapeProduct } from "@/lib/firecrawl";
import { validateProductUrl } from "@/lib/security/url-validator";
import { checkSingleProductPrice } from "@/lib/services/price-monitor";
import { parsePrice } from "@/lib/utils/price";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { createAdminClient } from "@/utils/supabase/admin";
import { createClient } from "@/utils/supabase/server";
import type { DigestFrequency, Product } from "@/lib/types";

const ProductSettingsSchema = z.object({
  target_price: z.number().min(0).max(1_000_000).nullable().optional(),
  alerts_enabled: z.boolean().optional(),
  tracking_status: z.enum(["active", "paused"]).optional(),
});

const NotificationPrefsSchema = z.object({
  email_enabled: z.boolean(),
  notify_on_any_drop: z.boolean(),
  notify_on_target_price: z.boolean(),
  min_drop_percentage: z.number().min(0).max(100),
  digest_frequency: z.enum(["instant", "daily", "off"]),
});

function revalidateDashboardRoutes(productId?: string) {
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/products");
  revalidatePath("/dashboard/history");
  revalidatePath("/dashboard/notifications");
  revalidatePath("/dashboard/settings");
  if (productId) {
    revalidatePath(`/dashboard/products/${productId}`);
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/");
  redirect("/");
}

export async function addProduct(formData: FormData) {
  const rawUrl = String(formData.get("url") ?? "");
  const rawTarget = formData.get("targetPrice");

  const validation = validateProductUrl(rawUrl);
  if (!validation.valid || !validation.url || !validation.normalizedUrl || !validation.domain) {
    return { error: validation.error ?? "Invalid URL" };
  }

  let parsedTarget: number | null = null;
  if (rawTarget !== null && String(rawTarget).trim() !== "") {
    parsedTarget = parsePrice(String(rawTarget));
    if (parsedTarget === null) {
      return { error: "Target price must be a valid positive number." };
    }
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Please sign in to track products." };
    }

    const rateLimit = checkRateLimit(`add:${user.id}`, 12, 10 * 60 * 1000);
    if (!rateLimit.allowed) {
      return {
        error: `Rate limit reached. Please wait ${rateLimit.retryAfterSeconds}s before adding more products.`,
      };
    }

    // Duplicate detection by normalized_url
    const { data: existing } = await supabase
      .from("products")
      .select("id, name")
      .eq("user_id", user.id)
      .eq("normalized_url", validation.normalizedUrl)
      .maybeSingle();

    if (existing) {
      return {
        error: `You're already tracking "${existing.name}".`,
        duplicate: true,
        existingProductId: existing.id as string,
      };
    }

    const scraped = await scrapeProduct(validation.url);
    const nowIso = new Date().toISOString();
    const initialStatus = scraped.availability === "out_of_stock" ? "unavailable" : "active";

    const { data: product, error: insertError } = await supabase
      .from("products")
      .insert({
        user_id: user.id,
        url: validation.url,
        normalized_url: validation.normalizedUrl,
        domain: validation.domain,
        name: scraped.productName,
        current_price: scraped.currentPrice,
        previous_price: null,
        original_price: scraped.originalPrice ?? scraped.currentPrice,
        lowest_price: scraped.currentPrice,
        highest_price: scraped.originalPrice
          ? Math.max(scraped.originalPrice, scraped.currentPrice)
          : scraped.currentPrice,
        target_price: parsedTarget,
        currency: scraped.currencyCode,
        image_url: scraped.productImageUrl,
        availability: scraped.availability,
        tracking_status: initialStatus,
        alerts_enabled: true,
        consecutive_failures: 0,
        last_checked_at: nowIso,
        last_successful_check_at: nowIso,
        updated_at: nowIso,
      })
      .select("*")
      .single<Product>();

    if (insertError || !product) {
      throw new Error(insertError?.message ?? "Failed to save product.");
    }

    // Insert initial price history record via admin client (price_history has read-only user RLS)
    const adminClient = createAdminClient();
    const { error: historyError } = await adminClient.from("price_history").insert({
      product_id: product.id,
      price: scraped.currentPrice,
      currency: scraped.currencyCode,
      checked_at: nowIso,
    });
    if (historyError) {
      await supabase.from("products").delete().eq("id", product.id).eq("user_id", user.id);
      throw new Error("We couldn't record the initial price. Please try again.");
    }

    revalidateDashboardRoutes(product.id);
    return {
      success: true,
      product,
      message: "Product added and initial price recorded.",
    };
  } catch (err) {
    console.error("Add product error:", err);
    return {
      error: err instanceof Error ? err.message : "Failed to add product.",
    };
  }
}

export async function retryProductCheck(productId: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Not authenticated." };

    const rateLimit = checkRateLimit(`retry:${user.id}`, 15, 10 * 60 * 1000);
    if (!rateLimit.allowed) {
      return {
        error: `Too many manual checks. Try again in ${rateLimit.retryAfterSeconds}s.`,
      };
    }

    const { data: product, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .eq("user_id", user.id)
      .maybeSingle<Product>();

    if (error || !product) {
      return { error: "Product not found." };
    }

    const adminClient = createAdminClient();
    const outcome = await checkSingleProductPrice(adminClient, product);

    revalidateDashboardRoutes(productId);

    if (!outcome.success) {
      return { error: outcome.error ?? "Price check failed. Please try again later." };
    }

    return {
      success: true,
      priceChanged: outcome.priceChanged,
      newPrice: outcome.newPrice,
      message: outcome.priceChanged
        ? "Price updated from latest check!"
        : "Price verified — no change since last check.",
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to check price." };
  }
}

export async function updateProductSettings(
  productId: string,
  rawInput: {
    target_price?: number | null;
    alerts_enabled?: boolean;
    tracking_status?: "active" | "paused";
  }
) {
  const parsed = ProductSettingsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: "Invalid product settings." };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Not authenticated." };

    const { data: updated, error } = await supabase
      .from("products")
      .update({
        ...parsed.data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", productId)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!updated) return { error: "Product not found." };

    revalidateDashboardRoutes(productId);
    return { success: true, message: "Product settings updated." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to update settings." };
  }
}

export async function deleteProduct(productId: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Not authenticated." };

    const { data: deleted, error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!deleted) return { error: "Product not found." };

    revalidateDashboardRoutes();
    return { success: true, message: "Product removed from tracking." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to remove product." };
  }
}

export async function bulkDeleteProducts(productIds: string[]) {
  if (!productIds.length) return { error: "No products selected." };

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Not authenticated." };

    const { error } = await supabase
      .from("products")
      .delete()
      .in("id", productIds)
      .eq("user_id", user.id);

    if (error) throw new Error(error.message);

    revalidateDashboardRoutes();
    return { success: true, message: `Removed ${productIds.length} product(s).` };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Bulk delete failed." };
  }
}

export async function bulkToggleAlerts(productIds: string[], enabled: boolean) {
  if (!productIds.length) return { error: "No products selected." };

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Not authenticated." };

    const { error } = await supabase
      .from("products")
      .update({ alerts_enabled: enabled, updated_at: new Date().toISOString() })
      .in("id", productIds)
      .eq("user_id", user.id);

    if (error) throw new Error(error.message);

    revalidateDashboardRoutes();
    return {
      success: true,
      message: `${enabled ? "Enabled" : "Paused"} alerts for ${productIds.length} product(s).`,
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to update alerts." };
  }
}

export async function markNotificationsRead(notificationIds?: string[]) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Not authenticated." };

    let query = supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id);

    if (notificationIds && notificationIds.length > 0) {
      query = query.in("id", notificationIds);
    } else {
      query = query.eq("is_read", false);
    }

    const { error } = await query;
    if (error) throw new Error(error.message);

    revalidateDashboardRoutes();
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to mark read." };
  }
}

export async function updateNotificationPreferences(rawInput: {
  email_enabled: boolean;
  notify_on_any_drop: boolean;
  notify_on_target_price: boolean;
  min_drop_percentage: number;
  digest_frequency: DigestFrequency;
}) {
  const parsed = NotificationPrefsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: "Invalid notification preferences." };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Not authenticated." };

    const { error } = await supabase.from("notification_preferences").upsert(
      {
        user_id: user.id,
        ...parsed.data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (error) throw new Error(error.message);

    revalidateDashboardRoutes();
    return { success: true, message: "Notification preferences saved." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to save preferences." };
  }
}

export async function getPriceHistory(productId: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return [];

    const { data, error } = await supabase
      .from("price_history")
      .select("*")
      .eq("product_id", productId)
      .order("checked_at", { ascending: true });

    if (error) throw error;
    return data || [];
  } catch {
    return [];
  }
}
