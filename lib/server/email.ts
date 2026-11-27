import { BUSINESS_INFO, formatINR } from "@/lib/config";
import type { OrderRecord } from "@/lib/server/db";

async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const apiKey = process.env.RESEND_API_KEY || process.env.EMAIL_API_KEY;
  const from = process.env.EMAIL_FROM || `SleptWell <${BUSINESS_INFO.supportEmail}>`;

  if (!apiKey) {
    console.info(`[SleptWell Email Dev Log] To: ${to} | Subject: ${subject}`);
    return { sent: false, mode: "logged" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html }),
    });
    return { sent: res.ok, mode: "resend" };
  } catch (err) {
    console.error("[SleptWell Email Error]", err);
    return { sent: false, mode: "error" };
  }
}

export async function sendOrderConfirmationEmail(order: OrderRecord) {
  const baseUrl = process.env.BASE_URL || process.env.NEXT_PUBLIC_SITE_URL || BUSINESS_INFO.siteUrl;
  const totalInr = Math.round(order.totalPaise / 100);
  const itemsHtml = order.items
    .map(
      (i) =>
        `<li>${i.name} (${i.variant}) × ${i.quantity} — <strong>${formatINR(
          Math.round(i.line_total_paise / 100)
        )}</strong></li>`
    )
    .join("");

  const html = `
    <div style="font-family: Georgia, serif; color: #3B2A20; background: #FAF6F0; padding: 32px; max-width: 600px;">
      <h1 style="margin: 0 0 8px;">Thank you for your SleptWell order</h1>
      <p style="font-family: sans-serif; font-size: 14px; color: #7A5A3E;">Order ID: <strong>${order.orderId}</strong></p>
      <ul style="font-family: sans-serif; font-size: 14px; padding-left: 18px;">${itemsHtml}</ul>
      <p style="font-family: sans-serif; font-size: 14px;">
        Total: <strong>${formatINR(totalInr)}</strong> (${order.paymentMethod === "cod" ? "Cash on Delivery" : "Paid Online"})
      </p>
      <p style="font-family: sans-serif; font-size: 13px; color: #7A5A3E;">
        Shipping to: ${order.address.name}, ${order.address.addressLine}, ${order.address.city}, ${order.address.state} - ${order.address.pincode}
      </p>
      <p style="font-family: sans-serif; font-size: 13px;">
        <a href="${baseUrl}/api/orders/${encodeURIComponent(order.orderId)}/invoice">Download Invoice</a> ·
        <a href="${baseUrl}/track-order">Track Order</a>
      </p>
    </div>
  `;

  await sendEmail({
    to: order.address.email,
    subject: `Your SleptWell order ${order.orderId} is confirmed`,
    html,
  });

  const ownerTo = process.env.STORE_OWNER_EMAIL || BUSINESS_INFO.ownerEmail;
  await sendEmail({
    to: ownerTo,
    subject: `[New Order] ${order.orderId} — ${formatINR(totalInr)}`,
    html,
  });
}

export function buildReviewRequestEmail(order: OrderRecord) {
  const baseUrl = process.env.BASE_URL || process.env.NEXT_PUBLIC_SITE_URL || BUSINESS_INFO.siteUrl;
  const reviewUrl = `${baseUrl}/product?reviewOrder=${encodeURIComponent(order.orderId)}#reviews`;
  return {
    to: order.address.email,
    subject: `How are you sleeping on your SleptWell pillow?`,
    html: `
      <div style="font-family: Georgia, serif; color: #3B2A20; background: #FAF6F0; padding: 32px; max-width: 600px;">
        <h2 style="margin: 0 0 12px;">Hi ${order.address.name.split(" ")[0]},</h2>
        <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6;">
          It's been a week since your SleptWell pillow arrived. We'd love an honest note on how your neck feels and how you're sleeping.
        </p>
        <p style="margin: 24px 0;">
          <a href="${reviewUrl}" style="background: #3B2A20; color: #FAF6F0; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-family: sans-serif; font-size: 13px;">
            Share Your Review
          </a>
        </p>
      </div>
    `,
  };
}
