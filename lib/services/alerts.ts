import type { SupabaseClient } from "@supabase/supabase-js";
import { sendPriceDropAlert } from "@/lib/email";
import type { NotificationPreferences, NotificationType, Product } from "@/lib/types";

interface AlertEvaluationInput {
  adminClient: SupabaseClient;
  product: Product;
  oldPrice: number;
  newPrice: number;
  previousLowest: number | null;
}

export interface AlertEvaluationResult {
  triggered: boolean;
  sent: boolean;
  type?: NotificationType;
}

export async function evaluateAndSendAlert({
  adminClient,
  product,
  oldPrice,
  newPrice,
  previousLowest,
}: AlertEvaluationInput): Promise<AlertEvaluationResult> {
  if (!product.alerts_enabled) {
    return { triggered: false, sent: false };
  }

  const isPriceDrop = newPrice < oldPrice;
  const hitTarget =
    product.target_price !== null &&
    newPrice <= product.target_price &&
    (oldPrice > product.target_price || isPriceDrop);
  const hitAllTimeLow =
    previousLowest !== null && newPrice < previousLowest && isPriceDrop;

  if (!isPriceDrop && !hitTarget) {
    return { triggered: false, sent: false };
  }

  // Load user's notification preferences (defaults if not yet created)
  const { data: prefs } = await adminClient
    .from("notification_preferences")
    .select("*")
    .eq("user_id", product.user_id)
    .maybeSingle<NotificationPreferences>();

  const emailEnabled = prefs ? prefs.email_enabled : true;
  const notifyOnAnyDrop = prefs ? prefs.notify_on_any_drop : true;
  const notifyOnTarget = prefs ? prefs.notify_on_target_price : true;
  const minDropPct = prefs ? Number(prefs.min_drop_percentage) : 1;
  const digestFreq = prefs ? prefs.digest_frequency : "instant";

  const dropPct = oldPrice > 0 ? ((oldPrice - newPrice) / oldPrice) * 100 : 0;

  let alertType: NotificationType | null = null;
  if (hitTarget && notifyOnTarget) {
    alertType = "target_reached";
  } else if (hitAllTimeLow && notifyOnAnyDrop && dropPct >= minDropPct) {
    alertType = "all_time_low";
  } else if (isPriceDrop && notifyOnAnyDrop && dropPct >= minDropPct) {
    alertType = "price_drop";
  }

  if (!alertType) {
    return { triggered: false, sent: false };
  }

  // Deterministic idempotency key per day/product/type/price prevents duplicate alerts
  const dayKey = new Date().toISOString().slice(0, 10);
  const idempotencyKey = `${product.id}:${alertType}:${newPrice.toFixed(2)}:${dayKey}`;

  const { data: inserted, error: insertError } = await adminClient
    .from("notifications")
    .upsert(
      {
        user_id: product.user_id,
        product_id: product.id,
        type: alertType,
        old_price: oldPrice,
        new_price: newPrice,
        currency: product.currency,
        delivery_status: emailEnabled && digestFreq !== "off" ? "pending" : "skipped",
        delivery_channel: "email",
        idempotency_key: idempotencyKey,
      },
      { onConflict: "idempotency_key", ignoreDuplicates: true }
    )
    .select("id")
    .maybeSingle();

  if (insertError || !inserted) {
    // Either already notified today for this exact price+type or DB error
    return { triggered: true, sent: false, type: alertType };
  }

  if (!emailEnabled || digestFreq === "off") {
    return { triggered: true, sent: false, type: alertType };
  }

  const {
    data: { user },
  } = await adminClient.auth.admin.getUserById(product.user_id);

  if (!user?.email) {
    await adminClient
      .from("notifications")
      .update({ delivery_status: "failed", error_message: "User email not found." })
      .eq("id", inserted.id);
    return { triggered: true, sent: false, type: alertType };
  }

  const emailResult = await sendPriceDropAlert(
    user.email,
    product,
    oldPrice,
    newPrice,
    alertType
  );

  await adminClient
    .from("notifications")
    .update({
      delivery_status: emailResult.success ? "sent" : "failed",
      sent_at: emailResult.success ? new Date().toISOString() : null,
      error_message: emailResult.error ?? null,
    })
    .eq("id", inserted.id);

  return { triggered: true, sent: emailResult.success, type: alertType };
}
