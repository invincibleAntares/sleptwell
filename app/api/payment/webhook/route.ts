import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  getOrderByPaymentId,
  getOrderByRazorpayOrderId,
  markOrderFailed,
  markOrderPaid,
  markOrderRefund,
  recordWebhookEventOnce,
} from "@/lib/server/db";
import { getRazorpayConfig } from "@/lib/server/env";
import { runPostPaymentOnce } from "@/lib/server/postPayment";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  const eventId = req.headers.get("x-razorpay-event-id") || "";
  const { webhookSecret } = getRazorpayConfig();

  if (!webhookSecret || webhookSecret.includes("choose_a_long")) {
    return NextResponse.json({ error: "Webhook secret not configured." }, { status: 500 });
  }

  const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  const valid =
    expected.length === signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(signature, "utf8"));

  if (!valid) {
    console.warn("[Security] Invalid Razorpay webhook signature");
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  let payload: {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string; amount?: number } };
      order?: { entity?: { id?: string; amount_paid?: number } };
      refund?: { entity?: { id?: string; payment_id?: string; amount?: number } };
    };
  };

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Malformed JSON." }, { status: 400 });
  }

  const eventType = payload.event || "unknown";
  const dedupKey =
    eventId ||
    `${eventType}:${payload.payload?.payment?.entity?.id || payload.payload?.refund?.entity?.id || rawBody.slice(0, 32)}`;

  const isNew = await recordWebhookEventOnce(dedupKey, eventType, rawBody);
  if (!isNew) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  const payment = payload.payload?.payment?.entity;
  const rzpOrder = payload.payload?.order?.entity;
  const refund = payload.payload?.refund?.entity;

  if ((eventType === "payment.captured" || eventType === "order.paid") && (payment?.order_id || rzpOrder?.id)) {
    const rzpOrderId = payment?.order_id || rzpOrder?.id || "";
    const order = await getOrderByRazorpayOrderId(rzpOrderId);
    if (order) {
      const paidAmount = payment?.amount ?? rzpOrder?.amount_paid;
      if (typeof paidAmount === "number" && paidAmount !== order.totalPaise) {
        console.warn(`[Webhook] Amount mismatch on ${order.orderId}: ${paidAmount} vs ${order.totalPaise}`);
      } else {
        const { order: paidOrder } = await markOrderPaid({
          orderId: order.orderId,
          paymentId: payment?.id || `wh_${Date.now()}`,
          source: "webhook",
        });
        if (paidOrder) {
          // Run post-payment async so webhook responds quickly
          void runPostPaymentOnce(paidOrder);
        }
      }
    }
  } else if (eventType === "payment.failed" && payment?.order_id) {
    const order = await getOrderByRazorpayOrderId(payment.order_id);
    if (order && order.status !== "PAID") {
      await markOrderFailed({ orderId: order.orderId, source: "webhook", note: payment.id });
    }
  } else if (eventType === "payment.authorized" && payment?.order_id) {
    console.info(`[Webhook] payment.authorized received for ${payment.order_id}`);
  } else if (
    (eventType === "refund.created" || eventType === "refund.processed") &&
    refund?.payment_id
  ) {
    const order = await getOrderByPaymentId(refund.payment_id);
    if (order) {
      await markOrderRefund({
        orderId: order.orderId,
        refundId: refund.id || `rfnd_${Date.now()}`,
        refundAmountPaise: Number(refund.amount ?? order.totalPaise),
        source: "webhook",
      });
    }
  }

  return NextResponse.json({ ok: true });
}
