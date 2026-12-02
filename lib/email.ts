import { Resend } from "resend";
import { formatPrice } from "@/lib/utils/price";
import type { NotificationType, Product } from "@/lib/types";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getAlertHeadline(type: NotificationType): string {
  switch (type) {
    case "target_reached":
      return "Target Price Reached";
    case "all_time_low":
      return "New All-Time Low";
    default:
      return "Price Drop Detected";
  }
}

export async function sendPriceDropAlert(
  userEmail: string,
  product: Pick<Product, "id" | "name" | "url" | "image_url" | "currency" | "domain">,
  oldPrice: number,
  newPrice: number,
  type: NotificationType = "price_drop"
): Promise<{ success: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !fromEmail) {
    return { success: false, error: "Email service is not configured." };
  }

  try {
    const resend = new Resend(apiKey);
    const priceDrop = Math.max(0, oldPrice - newPrice);
    const percentageDrop = oldPrice > 0 ? ((priceDrop / oldPrice) * 100).toFixed(1) : "0.0";
    const safeName = escapeHtml(product.name);
    const safeUrl = escapeHtml(product.url);
    const safeDomain = escapeHtml(product.domain || "retailer");
    const safeImage = product.image_url ? escapeHtml(product.image_url) : null;
    const headline = getAlertHeadline(type);

    const formattedOld = escapeHtml(formatPrice(oldPrice, product.currency));
    const formattedNew = escapeHtml(formatPrice(newPrice, product.currency));
    const formattedSavings = escapeHtml(formatPrice(priceDrop, product.currency));

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: userEmail,
      subject: `${headline}: ${product.name.slice(0, 55)} (${percentageDrop}% off)`,
      html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background-color:#09090b;color:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#09090b;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#111114;border:1px solid #27272a;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:24px 28px;border-bottom:1px solid #27272a;">
              <span style="font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#10b981;">PriceDrop Alert</span>
              <h1 style="margin:8px 0 0;font-size:22px;font-weight:700;color:#fafafa;">${headline}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              ${
                safeImage
                  ? `<div style="text-align:center;margin-bottom:20px;background:#18181b;border-radius:8px;padding:16px;"><img src="${safeImage}" alt="${safeName}" style="max-width:100%;max-height:180px;object-fit:contain;" /></div>`
                  : ""
              }
              <p style="margin:0 0 6px;font-size:12px;color:#a1a1aa;text-transform:uppercase;letter-spacing:0.05em;">${safeDomain}</p>
              <p style="margin:0 0 24px;font-size:16px;font-weight:600;line-height:1.45;color:#fafafa;">${safeName}</p>
              <div style="background-color:#18181b;border:1px solid #27272a;border-radius:10px;padding:20px;text-align:center;margin-bottom:24px;">
                <span style="display:inline-block;background-color:rgba(16,185,129,0.14);color:#34d399;border:1px solid rgba(16,185,129,0.3);padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;margin-bottom:12px;">
                  SAVE ${percentageDrop}% (${formattedSavings})
                </span>
                <div style="margin-top:4px;">
                  <span style="color:#71717a;text-decoration:line-through;font-size:16px;margin-right:10px;">${formattedOld}</span>
                  <span style="color:#fafafa;font-size:30px;font-weight:700;">${formattedNew}</span>
                </div>
              </div>
              <div style="text-align:center;">
                <a href="${safeUrl}" style="display:inline-block;background-color:#10b981;color:#052e16;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">View Product</a>
              </div>
              <p style="margin:16px 0 0;text-align:center;font-size:12px;color:#71717a;">
                <a href="${escapeHtml((process.env.NEXT_PUBLIC_SITE_URL || "https://pricedropnotify.vercel.app").replace(/\/$/, ""))}/dashboard/products/${escapeHtml(product.id)}" style="color:#a1a1aa;text-decoration:underline;">Manage target price &amp; alerts</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;border-top:1px solid #27272a;text-align:center;font-size:12px;color:#71717a;">
              You received this alert because price notifications are enabled for this item on PriceDrop.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to send email.",
    };
  }
}
