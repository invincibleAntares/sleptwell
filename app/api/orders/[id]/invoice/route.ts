import { NextResponse } from "next/server";
import { BUSINESS_INFO, formatINR } from "@/lib/config";
import { isAdminAuthorized, verifyOrderAccessToken } from "@/lib/server/adminAuth";
import { getOrderById } from "@/lib/server/db";

function escapeHtml(val: string | number | null | undefined): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  const contact = (searchParams.get("contact") || "").trim().toLowerCase();

  const order = await getOrderById(id);

  if (!order) {
    return new NextResponse("Order not found", { status: 404 });
  }

  const hasAdmin = isAdminAuthorized(req);
  const hasToken = verifyOrderAccessToken(order.orderId, token);
  const orderEmail = (order.address?.email || "").trim().toLowerCase();
  const orderPhone = (order.address?.phone || "").replace(/\D/g, "");
  const contactDigits = contact.replace(/\D/g, "");
  const hasContact =
    Boolean(contact) &&
    ((Boolean(orderEmail) && orderEmail === contact) ||
      (Boolean(orderPhone) &&
        contactDigits.length >= 10 &&
        orderPhone.slice(-10) === contactDigits.slice(-10)));

  if (!hasAdmin && !hasToken && !hasContact) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const rows = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #E4D5BE;">${escapeHtml(i.name)}<br><small style="color:#7A5A3E;">${escapeHtml(i.variant)}</small></td>
        <td style="padding:10px;border-bottom:1px solid #E4D5BE;text-align:center;">${i.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #E4D5BE;text-align:right;">${formatINR(Math.round(i.unit_price_paise / 100))}</td>
        <td style="padding:10px;border-bottom:1px solid #E4D5BE;text-align:right;">${formatINR(Math.round(i.line_total_paise / 100))}</td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${order.orderId} — SleptWell</title>
  <style>
    body { font-family: system-ui, sans-serif; color: #3B2A20; background: #FAF6F0; padding: 40px 20px; }
    .card { max-width: 720px; margin: 0 auto; background: #FFFDF9; border: 1px solid #E4D5BE; border-radius: 16px; padding: 32px; }
    @media print { body { background: #FFFDF9; padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #E4D5BE;padding-bottom:20px;">
      <div>
        <h1 style="font-family:Georgia,serif;margin:0;font-size:28px;">SleptWell</h1>
        <p style="margin:4px 0 0;font-size:12px;color:#7A5A3E;">${BUSINESS_INFO.supportEmail ? `${BUSINESS_INFO.supportEmail} · ` : ""}${BUSINESS_INFO.countryOfOrigin}</p>
      </div>
      <div style="text-align:right;font-size:13px;">
        <strong>TAX INVOICE</strong><br>
        Order: ${order.orderId}<br>
        Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}<br>
        Status: ${order.status === "PENDING_COD" ? "Cash on Delivery (Pending)" : escapeHtml(order.status)}
      </div>
    </div>

    <div style="margin:20px 0;font-size:13px;">
      <strong>Billed &amp; Shipped To:</strong><br>
      ${escapeHtml(order.address.name)} · ${escapeHtml(order.address.phone)}<br>
      ${escapeHtml(order.address.addressLine)}, ${escapeHtml(order.address.city)}, ${escapeHtml(order.address.state)} - ${escapeHtml(order.address.pincode)}
    </div>

    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <thead>
        <tr style="background:#F1E9DC;text-align:left;">
          <th style="padding:10px;">Item</th>
          <th style="padding:10px;text-align:center;">Qty</th>
          <th style="padding:10px;text-align:right;">Price</th>
          <th style="padding:10px;text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div style="margin-top:20px;max-width:280px;margin-left:auto;font-size:14px;line-height:1.8;">
      <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${formatINR(Math.round(order.subtotalPaise / 100))}</span></div>
      ${order.discountPaise > 0 ? `<div style="display:flex;justify-content:space-between;color:#4F6248;"><span>Discount (${order.couponCode})</span><span>-${formatINR(Math.round(order.discountPaise / 100))}</span></div>` : ""}
      <div style="display:flex;justify-content:space-between;"><span>Shipping</span><span>${order.shippingPaise === 0 ? "Free" : formatINR(Math.round(order.shippingPaise / 100))}</span></div>
      ${order.codFeePaise > 0 ? `<div style="display:flex;justify-content:space-between;"><span>COD Fee</span><span>${formatINR(Math.round(order.codFeePaise / 100))}</span></div>` : ""}
      <div style="display:flex;justify-content:space-between;border-top:1px solid #E4D5BE;padding-top:8px;margin-top:6px;font-weight:600;font-size:16px;">
        <span>Total (incl. GST)</span><span>${formatINR(Math.round(order.totalPaise / 100))}</span>
      </div>
    </div>

    <div class="no-print" style="margin-top:28px;text-align:center;">
      <button onclick="window.print()" style="background:#3B2A20;color:#FAF6F0;border:none;padding:10px 24px;border-radius:999px;cursor:pointer;font-size:13px;">Print / Save PDF Invoice</button>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
