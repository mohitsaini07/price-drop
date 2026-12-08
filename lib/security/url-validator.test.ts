import { describe, expect, it } from "vitest";
import { validateProductUrl } from "./url-validator";

describe("validateProductUrl", () => {
  it("normalizes Amazon links and strips tracking parameters", () => {
    const result = validateProductUrl(
      "https://www.amazon.com/gp/product/B0ABCDE123?utm_source=newsletter&tag=affiliate"
    );

    expect(result).toMatchObject({
      valid: true,
      domain: "amazon.com",
      normalizedUrl: "https://www.amazon.com/gp/product/B0ABCDE123",
    });
  });

  it.each([
    "http://localhost:3000/product",
    "http://127.0.0.1/product",
    "http://169.254.169.254/latest/meta-data",
    "ftp://example.com/product",
    "https://user:password@example.com/product",
  ])("rejects unsafe or unsupported URL: %s", (url) => {
    expect(validateProductUrl(url).valid).toBe(false);
  });
});
