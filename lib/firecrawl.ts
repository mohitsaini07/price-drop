import Firecrawl from "@mendable/firecrawl-js";
import { validateProductUrl } from "@/lib/security/url-validator";
import { normalizeCurrency, parsePrice } from "@/lib/utils/price";
import type { AvailabilityStatus, ScrapedProductData } from "@/lib/types";

const SCRAPE_TIMEOUT_MS = 25_000;

function getFirecrawlClient() {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    throw new Error("FIRECRAWL_API_KEY is not configured.");
  }
  return new Firecrawl({ apiKey });
}

function normalizeAvailability(raw: unknown): AvailabilityStatus {
  if (typeof raw !== "string") return "unknown";
  const val = raw.toLowerCase().trim();
  if (val.includes("out") || val.includes("unavailable") || val.includes("sold")) {
    return "out_of_stock";
  }
  if (val.includes("in_stock") || val.includes("in stock") || val.includes("available")) {
    return "in_stock";
  }
  return "unknown";
}

function sanitizeImageUrl(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function scrapeProduct(rawUrl: string): Promise<ScrapedProductData> {
  const validation = validateProductUrl(rawUrl);
  if (!validation.valid || !validation.url) {
    throw new Error(validation.error ?? "Invalid product URL.");
  }

  const firecrawl = getFirecrawlClient();

  const scrapePromise = firecrawl.scrape(validation.url, {
    formats: [
      {
        type: "json",
        schema: {
          type: "object",
          required: ["productName", "currentPrice"],
          properties: {
            productName: { type: "string" },
            currentPrice: { type: "string" },
            originalPrice: { type: "string" },
            currencyCode: { type: "string" },
            productImageUrl: { type: "string" },
            availability: { type: "string" },
          },
        },
        prompt:
          "Extract the product title as 'productName', the current selling price as 'currentPrice', the original/list/MRP price before discount if shown as 'originalPrice', the 3-letter ISO currency code (USD, INR, EUR, GBP, etc.) as 'currencyCode', the main product image URL as 'productImageUrl', and stock status ('in_stock' or 'out_of_stock') as 'availability'.",
      },
    ],
  });

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("Scrape request timed out after 25s.")), SCRAPE_TIMEOUT_MS);
  });

  const result = await Promise.race([scrapePromise, timeoutPromise]);
  const extracted = (result as { json?: Record<string, unknown> })?.json;

  if (!extracted || typeof extracted.productName !== "string" || !extracted.productName.trim()) {
    throw new Error("Could not extract product name from this page.");
  }

  const currentPrice = parsePrice(extracted.currentPrice);
  if (currentPrice === null) {
    throw new Error("Could not extract a valid current price from this page.");
  }

  const originalPrice = parsePrice(extracted.originalPrice);

  return {
    productName: extracted.productName.trim().slice(0, 300),
    currentPrice,
    originalPrice:
      originalPrice !== null && originalPrice >= currentPrice ? originalPrice : null,
    currencyCode: normalizeCurrency(extracted.currencyCode),
    productImageUrl: sanitizeImageUrl(extracted.productImageUrl),
    availability: normalizeAvailability(extracted.availability),
  };
}
