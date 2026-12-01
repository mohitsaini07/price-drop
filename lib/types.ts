export type TrackingStatus = "active" | "paused" | "error" | "unavailable";
export type AvailabilityStatus = "in_stock" | "out_of_stock" | "unknown";
export type NotificationType = "price_drop" | "target_reached" | "all_time_low";
export type DeliveryStatus = "pending" | "sent" | "failed" | "skipped";
export type DigestFrequency = "instant" | "daily" | "off";

export interface Product {
  id: string;
  user_id: string;
  url: string;
  normalized_url: string;
  domain: string;
  name: string;
  current_price: number;
  previous_price: number | null;
  original_price: number | null;
  lowest_price: number | null;
  highest_price: number | null;
  target_price: number | null;
  currency: string;
  image_url: string | null;
  availability: AvailabilityStatus;
  tracking_status: TrackingStatus;
  alerts_enabled: boolean;
  consecutive_failures: number;
  last_error: string | null;
  last_checked_at: string | null;
  last_successful_check_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PriceHistoryPoint {
  id: string;
  product_id: string;
  price: number;
  currency: string;
  checked_at: string;
}

export interface NotificationPreferences {
  user_id: string;
  email_enabled: boolean;
  notify_on_any_drop: boolean;
  notify_on_target_price: boolean;
  min_drop_percentage: number;
  digest_frequency: DigestFrequency;
  created_at: string;
  updated_at: string;
}

export interface NotificationRecord {
  id: string;
  user_id: string;
  product_id: string;
  type: NotificationType;
  old_price: number;
  new_price: number;
  currency: string;
  delivery_status: DeliveryStatus;
  delivery_channel: string;
  error_message: string | null;
  idempotency_key: string;
  is_read: boolean;
  created_at: string;
  sent_at: string | null;
  product?: Pick<Product, "id" | "name" | "url" | "image_url" | "domain"> | null;
}

export interface PriceCheckLog {
  id: string;
  product_id: string;
  run_id: string;
  status: "success" | "failed" | "skipped";
  extracted_price: number | null;
  error_message: string | null;
  duration_ms: number | null;
  checked_at: string;
}

export interface ScrapedProductData {
  productName: string;
  currentPrice: number;
  originalPrice: number | null;
  currencyCode: string;
  productImageUrl: string | null;
  availability: AvailabilityStatus;
}

export interface DashboardStats {
  totalTracked: number;
  activeTracked: number;
  errorCount: number;
  recentDropsCount: number;
  targetReachedCount: number;
  totalPotentialSavings: number;
  primaryCurrency: string;
}
