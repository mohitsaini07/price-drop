const SYMBOL_TO_CURRENCY: Record<string, string> = {
  $: "USD",
  "US$": "USD",
  "₹": "INR",
  "€": "EUR",
  "£": "GBP",
  "¥": "JPY",
  "C$": "CAD",
  "A$": "AUD",
};

export function normalizeCurrency(raw: unknown): string {
  if (typeof raw !== "string") return "USD";
  const trimmed = raw.trim();
  if (!trimmed) return "USD";

  if (SYMBOL_TO_CURRENCY[trimmed]) {
    return SYMBOL_TO_CURRENCY[trimmed];
  }

  const upper = trimmed.toUpperCase();
  if (/^[A-Z]{3}$/.test(upper)) {
    return upper;
  }

  for (const [sym, code] of Object.entries(SYMBOL_TO_CURRENCY)) {
    if (trimmed.includes(sym)) return code;
  }

  return "USD";
}

export function parsePrice(raw: unknown): number | null {
  if (typeof raw === "number") {
    return Number.isFinite(raw) && raw >= 0 ? Math.round(raw * 100) / 100 : null;
  }

  if (typeof raw !== "string") return null;

  let cleaned = raw.trim();
  if (!cleaned) return null;

  // Strip currency symbols, letters, spaces
  cleaned = cleaned.replace(/[^0-9.,]/g, "");
  if (!cleaned) return null;

  // Handle European format like 1.299,00 vs US/IN format 1,299.00
  const lastDot = cleaned.lastIndexOf(".");
  const lastComma = cleaned.lastIndexOf(",");

  if (lastComma > lastDot) {
    // Decimal separator is comma if there are 1 or 2 digits after it
    const afterComma = cleaned.slice(lastComma + 1);
    if (afterComma.length <= 2) {
      cleaned = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      cleaned = cleaned.replace(/,/g, "");
    }
  } else {
    cleaned = cleaned.replace(/,/g, "");
  }

  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) return null;

  return Math.round(num * 100) / 100;
}

export function formatPrice(amount: number, currency = "USD"): string {
  const safeCurrency = normalizeCurrency(currency);
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: safeCurrency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${safeCurrency} ${amount.toFixed(2)}`;
  }
}

export interface PriceDelta {
  diff: number;
  percentChange: number;
  direction: "down" | "up" | "flat";
  isSignificantDrop: boolean;
}

export function computePriceDelta(
  currentPrice: number,
  previousPrice: number | null | undefined,
  significantThresholdPct = 5
): PriceDelta {
  if (previousPrice == null || !Number.isFinite(previousPrice) || previousPrice <= 0) {
    return { diff: 0, percentChange: 0, direction: "flat", isSignificantDrop: false };
  }

  const diff = Math.round((currentPrice - previousPrice) * 100) / 100;
  const percentChange = Math.round(((currentPrice - previousPrice) / previousPrice) * 1000) / 10;

  if (diff < 0) {
    return {
      diff,
      percentChange,
      direction: "down",
      isSignificantDrop: Math.abs(percentChange) >= significantThresholdPct,
    };
  }
  if (diff > 0) {
    return { diff, percentChange, direction: "up", isSignificantDrop: false };
  }
  return { diff: 0, percentChange: 0, direction: "flat", isSignificantDrop: false };
}
