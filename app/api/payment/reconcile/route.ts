import { NextResponse } from "next/server";
import {
  cancelVeryOldOrders,
  getStaleCreatedOrders,
  markOrderPaid,
} from "@/lib/server/db";
import { getRazorpayConfig } from "@/lib/server/env";
import { runPostPaymentOnce } from "@/lib/server/postPayment";

export async function POST(req: Request) {
  const expected = process.env.ADMIN_PASSWORD || "change_me";
  const provided = req.headers.get("x-admin-password") || "";
  if (provided !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { keyId, keySecret, hasValidKeys } = getRazorpayConfig();
  const stale = await getStaleCreatedOrders(15);
  let reconciled = 0;

  if (hasValidKeys) {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    for (const order of stale) {
      if (!order.razorpayOrderId) continue;
      try {
        const res = await fetch(
          `https://api.razorpay.com/v1/orders/${encodeURIComponent(order.razorpayOrderId)}/payments`,
          { headers: { Authorization: `Basic ${auth}` } }
        );
        if (!res.ok) continue;
        const data = (await res.json()) as {
          items?: { id: string; status: string; amount: number }[];
        };
        const captured = data.items?.find(
          (p) => p.status === "captured" && Number(p.amount) === order.totalPaise
        );
        if (captured) {
          const { updated, order: paidOrder } = await markOrderPaid({
            orderId: order.orderId,
            paymentId: captured.id,
            source: "reconcile",
          });
          if (updated && paidOrder) {
            await runPostPaymentOnce(paidOrder);
            reconciled += 1;
          }
        }
      } catch {
        // Continue checking remaining orders
      }
    }
  }

  const cancelled = await cancelVeryOldOrders(24);
  return NextResponse.json({ ok: true, checked: stale.length, reconciled, cancelled });
}

