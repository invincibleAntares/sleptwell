import { BUSINESS_INFO, formatINR } from "@/lib/config";
import { createOrderAccessToken } from "@/lib/server/adminAuth";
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
  const discountInr = Math.round(order.discountPaise / 100);
  const shippingInr = Math.round(order.shippingPaise / 100);
  const itemsHtml = order.items
    .map(
      (i) =>
        `<li>${i.name} (${i.variant}) × ${i.quantity} — <strong>${formatINR(
          Math.round(i.line_total_paise / 100)
        )}</strong></li>`
    )
    .join("");

  const html = `
    <div style="font-family: Georgia, serif; color: #3B2A20; background: #FAF6F0; padding: 32px; max-width: 600px; border-radius: 16px;">
      <p style="font-family: sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #A67B5B; margin: 0 0 8px;">Order Confirmed</p>
      <h1 style="margin: 0 0 8px; font-size: 26px;">Thank you for your SleptWell order</h1>
      <p style="font-family: sans-serif; font-size: 14px; color: #7A5A3E; margin: 0 0 18px;">
        Order ID: <strong style="color: #3B2A20;">${order.orderId}</strong>
      </p>
      <div style="background: #FFFDF9; border: 1px solid #E4D5BE; border-radius: 12px; padding: 16px; margin-bottom: 16px;">
        <ul style="font-family: sans-serif; font-size: 14px; padding-left: 18px; margin: 0 0 12px;">${itemsHtml}</ul>
        ${discountInr > 0 ? `<p style="font-family: sans-serif; font-size: 13px; color: #4F6248; margin: 4px 0;">Coupon (${order.couponCode}): -${formatINR(discountInr)}</p>` : ""}
        <p style="font-family: sans-serif; font-size: 13px; color: #7A5A3E; margin: 4px 0;">Shipping: ${shippingInr === 0 ? "Free" : formatINR(shippingInr)}</p>
        <p style="font-family: sans-serif; font-size: 15px; margin: 8px 0 0; padding-top: 8px; border-top: 1px solid #E4D5BE;">
          ${order.paymentMethod === "cod" ? "Amount Due on Delivery (COD)" : "Total Paid"}: <strong>${formatINR(totalInr)}</strong>
        </p>
      </div>
      <div style="font-family: sans-serif; font-size: 13px; color: #3B2A20; line-height: 1.6; margin-bottom: 16px;">
        <strong>Delivery Address:</strong><br/>
        ${order.address.name} (${order.address.phone})<br/>
        ${order.address.addressLine}<br/>
        ${order.address.city}, ${order.address.state} - ${order.address.pincode}
        ${
          typeof order.address.lat === "number" && typeof order.address.lng === "number"
            ? `<br/><span style="color:#7A5A3E;">Pinned Location: ${order.address.lat}, ${order.address.lng} (<a href="https://maps.google.com/?q=${order.address.lat},${order.address.lng}" style="color:#3B2A20;">View on Map</a>)</span>`
            : ""
        }
      </div>
      <p style="font-family: sans-serif; font-size: 13px; color: #4F6248; font-weight: 600; margin: 0 0 18px;">
        Estimated Delivery: 1–3 business days (ships within 24 hours)
      </p>
      <p style="font-family: sans-serif; font-size: 13px;">
        <a href="${baseUrl}/track-order" style="background: #3B2A20; color: #FAF6F0; padding: 10px 20px; border-radius: 999px; text-decoration: none; display: inline-block; margin-right: 8px;">Track Order</a>
        <a href="${baseUrl}/api/orders/${encodeURIComponent(order.orderId)}/invoice?token=${encodeURIComponent(createOrderAccessToken(order.orderId))}" style="color: #3B2A20; text-decoration: underline;">Download Invoice</a>
      </p>
    </div>
  `;

  await sendEmail({
    to: order.address.email,
    subject: `Your SleptWell order ${order.orderId} is confirmed`,
    html,
  });

  const ownerTo = process.env.STORE_OWNER_EMAIL || BUSINESS_INFO.ownerEmail;
  if (ownerTo) {
    await sendEmail({
      to: ownerTo,
      subject: `[New Order] ${order.orderId} — ${formatINR(totalInr)} (${order.paymentMethod === "cod" ? "COD" : "Online"})`,
      html,
    });
  }
}

export async function sendOrderStatusEmail(order: OrderRecord) {
  const baseUrl = process.env.BASE_URL || process.env.NEXT_PUBLIC_SITE_URL || BUSINESS_INFO.siteUrl;
  const trackBtn = order.trackingUrl
    ? `<a href="${order.trackingUrl}" style="background: #3B2A20; color: #FAF6F0; padding: 10px 20px; border-radius: 999px; text-decoration: none; display: inline-block; margin-right: 8px;">Track Courier</a>`
    : "";

  const html = `
    <div style="font-family: Georgia, serif; color: #3B2A20; background: #FAF6F0; padding: 32px; max-width: 600px; border-radius: 16px;">
      <p style="font-family: sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #A67B5B; margin: 0 0 8px;">Order Update</p>
      <h1 style="margin: 0 0 8px; font-size: 24px;">Your order is now: ${order.trackingStage}</h1>
      <p style="font-family: sans-serif; font-size: 14px; color: #7A5A3E; margin: 0 0 16px;">
        Order ID: <strong style="color: #3B2A20;">${order.orderId}</strong>
      </p>
      <p style="font-family: sans-serif; font-size: 14px; color: #3B2A20; line-height: 1.6;">
        Hi ${order.address.name.split(" ")[0]}, your SleptWell pillow status has been updated to <strong>${order.trackingStage}</strong>.
        Estimated delivery: <strong>${order.estimatedDelivery}</strong>.
      </p>
      <div style="font-family: sans-serif; font-size: 13px; color: #7A5A3E; margin: 16px 0;">
        Delivering to: ${order.address.addressLine}, ${order.address.city}, ${order.address.state} - ${order.address.pincode}
      </div>
      <p style="font-family: sans-serif; font-size: 13px; margin-top: 20px;">
        ${trackBtn}
        <a href="${baseUrl}/track-order" style="border: 1px solid #3B2A20; color: #3B2A20; padding: 10px 20px; border-radius: 999px; text-decoration: none; display: inline-block;">View Order Status</a>
      </p>
    </div>
  `;

  await sendEmail({
    to: order.address.email,
    subject: `Order ${order.orderId} update: ${order.trackingStage}`,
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
