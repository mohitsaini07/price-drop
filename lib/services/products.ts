import { cache } from "react";
import { createClient } from "@/utils/supabase/server";
import type {
  DashboardStats,
  NotificationPreferences,
  NotificationRecord,
  PriceCheckLog,
  PriceHistoryPoint,
  Product,
} from "@/lib/types";

export const getAuthenticatedContext = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { supabase, user };
});

export const getUserProducts = cache(async (): Promise<Product[]> => {
  const { supabase, user } = await getAuthenticatedContext();

  if (!user) return [];

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Product[];
});

export const getProductById = cache(async (productId: string): Promise<{
  product: Product | null;
  history: PriceHistoryPoint[];
  logs: PriceCheckLog[];
  notifications: NotificationRecord[];
}> => {
  const { supabase, user } = await getAuthenticatedContext();

  if (!user) {
    return { product: null, history: [], logs: [], notifications: [] };
  }

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .eq("user_id", user.id)
    .maybeSingle<Product>();

  if (!product) {
    return { product: null, history: [], logs: [], notifications: [] };
  }

  const [historyRes, logsRes, notifRes] = await Promise.all([
    supabase
      .from("price_history")
      .select("*")
      .eq("product_id", product.id)
      .order("checked_at", { ascending: true }),
    supabase
      .from("price_check_logs")
      .select("*")
      .eq("product_id", product.id)
      .order("checked_at", { ascending: false })
      .limit(20),
    supabase
      .from("notifications")
      .select("*")
      .eq("product_id", product.id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return {
    product,
    history: (historyRes.data as PriceHistoryPoint[]) ?? [],
    logs: (logsRes.data as PriceCheckLog[]) ?? [],
    notifications: (notifRes.data as NotificationRecord[]) ?? [],
  };
});

export const getAllUserPriceHistory = cache(async (): Promise<
  Array<PriceHistoryPoint & { product_name: string; domain: string }>
> => {
  const { supabase, user } = await getAuthenticatedContext();

  if (!user) return [];

  const { data: products } = await supabase
    .from("products")
    .select("id, name, domain")
    .eq("user_id", user.id);

  if (!products || products.length === 0) return [];

  const productMap = new Map(
    products.map((p) => [p.id, { name: p.name as string, domain: p.domain as string }])
  );

  const { data: history } = await supabase
    .from("price_history")
    .select("*")
    .in(
      "product_id",
      products.map((p) => p.id)
    )
    .order("checked_at", { ascending: true })
    .limit(500);

  if (!history) return [];

  return (history as PriceHistoryPoint[]).map((point) => {
    const meta = productMap.get(point.product_id);
    return {
      ...point,
      product_name: meta?.name ?? "Product",
      domain: meta?.domain ?? "",
    };
  });
});

export const getUserNotifications = cache(async (): Promise<NotificationRecord[]> => {
  const { supabase, user } = await getAuthenticatedContext();

  if (!user) return [];

  const { data, error } = await supabase
    .from("notifications")
    .select("*, product:products(id, name, url, image_url, domain)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) return [];
  return data as NotificationRecord[];
});

export const getUserNotificationPreferences = cache(
  async (): Promise<NotificationPreferences | null> => {
    const { supabase, user } = await getAuthenticatedContext();

    if (!user) return null;

    const { data } = await supabase
      .from("notification_preferences")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle<NotificationPreferences>();

    if (data) return data;

    return {
      user_id: user.id,
      email_enabled: true,
      notify_on_any_drop: true,
      notify_on_target_price: true,
      min_drop_percentage: 1,
      digest_frequency: "instant",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }
);

export function computeDashboardStats(products: Product[]): DashboardStats {
  const totalTracked = products.length;
  const activeTracked = products.filter((p) => p.tracking_status === "active").length;
  const errorCount = products.filter(
    (p) => p.tracking_status === "error" || p.tracking_status === "unavailable"
  ).length;

  const recentDropsCount = products.filter(
    (p) =>
      p.previous_price !== null &&
      Number(p.current_price) < Number(p.previous_price)
  ).length;

  const targetReachedCount = products.filter(
    (p) =>
      p.target_price !== null &&
      Number(p.current_price) <= Number(p.target_price)
  ).length;

  const currencyCounts = new Map<string, number>();
  let totalPotentialSavings = 0;

  for (const p of products) {
    const curr = p.currency || "USD";
    currencyCounts.set(curr, (currencyCounts.get(curr) ?? 0) + 1);

    const referenceHigh =
      p.original_price !== null
        ? Number(p.original_price)
        : p.highest_price !== null
          ? Number(p.highest_price)
          : p.previous_price !== null
            ? Number(p.previous_price)
            : Number(p.current_price);

    const diff = referenceHigh - Number(p.current_price);
    if (diff > 0) {
      totalPotentialSavings += diff;
    }
  }

  let primaryCurrency = "USD";
  let maxCount = 0;
  for (const [curr, count] of currencyCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      primaryCurrency = curr;
    }
  }

  return {
    totalTracked,
    activeTracked,
    errorCount,
    recentDropsCount,
    targetReachedCount,
    totalPotentialSavings: Math.round(totalPotentialSavings * 100) / 100,
    primaryCurrency,
  };
}
