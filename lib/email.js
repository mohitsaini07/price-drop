import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendPriceDropAlert(
  userEmail,
  product,
  oldPrice,
  newPrice
) {
  try {
    const priceDrop = oldPrice - newPrice;
    const percentageDrop = ((priceDrop / oldPrice) * 100).toFixed(1);

    const { data, error } = await resend.emails.send({
      from: "DealDrop <onboarding@resend.dev>",
      to: userEmail,
      subject: `Price Drop Alert: ${product.name.substring(0, 50)}...`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
                body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.5; color: #374151; background-color: #f3f4f6; margin: 0; padding: 0; }
                .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
                .header { background-color: #FA5D19; padding: 32px 24px; text-align: center; }
                .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em; }
                .content { padding: 32px 24px; }
                .product-image { margin-bottom: 24px; text-align: center; }
                .product-image img { max-width: 100%; max-height: 200px; border-radius: 8px; object-fit: contain; }
                .product-name { font-size: 18px; font-weight: 600; color: #111827; margin-bottom: 24px; text-align: center; line-height: 1.4; }
                .price-card { background-color: #f9fafb; border-radius: 12px; padding: 24px; margin-bottom: 24px; text-align: center; border: 1px solid #e5e7eb; }
                .discount-badge { display: inline-block; background-color: #ecfdf5; color: #059669; padding: 6px 16px; border-radius: 9999px; font-size: 14px; font-weight: 700; margin-bottom: 12px; }
                .prices { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; }
                .old-price { color: #6b7280; text-decoration: line-through; font-size: 18px; }
                .new-price { color: #FA5D19; font-size: 36px; font-weight: 800; line-height: 1; }
                .btn-container { text-align: center; margin-top: 32px; }
                .btn { display: inline-block; background-color: #FA5D19; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; transition: background-color 0.2s; box-shadow: 0 2px 4px rgba(250, 93, 25, 0.2); }
                .btn:hover { background-color: #ea580c; }
                .footer { padding: 24px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; background-color: #f9fafb; }
                .currency { font-size: 0.6em; vertical-align: super; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Deals, dropped. 📉</h1>
                </div>
                <div class="content">
                    ${
                      product.image_url
                        ? `<div class="product-image"><img src="${product.image_url}" alt="${product.name}" /></div>`
                        : ""
                    }
                    <div class="product-name">${product.name}</div>
                    
                    <div class="price-card">
                        <div class="discount-badge">SAVE ${percentageDrop}%</div>
                        <div class="prices">
                            <span class="old-price">
                                ${product.currency} ${oldPrice}
                            </span>
                            <span class="new-price">
                                ${product.currency} ${newPrice}
                            </span>
                        </div>
                    </div>

                    <div class="btn-container">
                        <a href="${product.url}" class="btn">View Deal Now</a>
                    </div>
                </div>
                <div class="footer">
                    <p>You're receiving this because you're tracking this product on DealDrop.</p>
                    <p style="margin-top: 8px;">&copy; ${new Date().getFullYear()} DealDrop. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>`,
    });

    if (error) {
      console.error("Resend error:", error);
      return { error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error sending email:", error);
    return { error };
  }
}
