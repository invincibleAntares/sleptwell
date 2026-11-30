import crypto from "crypto";
import { NextResponse } from "next/server";
import { createOrderAccessToken } from "@/lib/server/adminAuth";
import {
  getOrderById,
  getOrderByRazorpayOrderId,
  markOrderFailed,
  markOrderPaid,
} from "@/lib/server/db";
import { getAppOptions, getRazorpayConfig } from "@/lib/server/env";
import { runPostPaymentOnce } from "@/lib/server/postPayment";

export async function POST(req: Request) {
  let body: {
    orderId?: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    simulatedOutcome?: "success" | "failed";
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const order = body.razorpay_order_id
    ? await getOrderByRazorpayOrderId(body.razorpay_order_id)
    : body.orderId
    ? await getOrderById(body.orderId)
    : null;

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (order.status === "PAID") {
    return NextResponse.json({ verified: true, our_order_id: order.orderId, alreadyProcessed: true });
  }

  const { isProd } = getAppOptions();
  const isSimulated = !isProd && Boolean(order.razorpayOrderId?.startsWith("order_sim_"));

  if (isSimulated) {
    if (body.simulatedOutcome === "failed") {
      await markOrderFailed({ orderId: order.orderId, source: "callback", note: "simulated" });
      return NextResponse.json({ verified: false, our_order_id: order.orderId }, { status: 400 });
    }
    const { order: paidOrder } = await markOrderPaid({
      orderId: order.orderId,
      paymentId: body.razorpay_payment_id || `pay_sim_${Date.now()}`,
      source: "callback",
    });
    if (paidOrder) await runPostPaymentOnce(paidOrder);
    return NextResponse.json({
      verified: true,
      our_order_id: order.orderId,
      order_token: createOrderAccessToken(order.orderId),
    });
  }

  if (!body.razorpay_order_id || !body.razorpay_payment_id || !body.razorpay_signature) {
    return NextResponse.json({ error: "Missing payment verification fields." }, { status: 400 });
  }

  const { keyId, keySecret, hasValidKeys } = getRazorpayConfig();
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${body.razorpay_order_id}|${body.razorpay_payment_id}`)
    .digest("hex");

  const sigMatch =
    expected.length === body.razorpay_signature.length &&
    crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(body.razorpay_signature, "utf8")
    );

  if (!sigMatch) {
    console.warn(`[Security] Invalid Razorpay callback signature for order ${order.orderId}`);
    return NextResponse.json({ verified: false, error: "Invalid signature." }, { status: 400 });
  }

  // Optional payment fetch to verify captured/authorized status and exact amount
  if (hasValidKeys) {
    try {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const payRes = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(body.razorpay_payment_id)}`,
        { headers: { Authorization: `Basic ${auth}` } }
      );
      if (payRes.ok) {
        const payData = (await payRes.json()) as { status?: string; amount?: number };
        if (
          (payData.status !== "captured" && payData.status !== "authorized") ||
          Number(payData.amount) !== order.totalPaise
        ) {
          console.warn(
            `[Security] Payment amount/status mismatch for ${order.orderId}: got ${payData.amount}/${payData.status}`
          );
          return NextResponse.json(
            { verified: false, error: "Payment amount or status mismatch." },
            { status: 400 }
          );
        }
      }
    } catch {
      // Proceed on valid HMAC signature if Razorpay fetch is temporarily unreachable
    }
  }

  const { order: paidOrder } = await markOrderPaid({
    orderId: order.orderId,
    paymentId: body.razorpay_payment_id,
    source: "callback",
  });
  if (paidOrder) await runPostPaymentOnce(paidOrder);

  return NextResponse.json({
    verified: true,
    our_order_id: order.orderId,
    order_token: createOrderAccessToken(order.orderId),
  });
}
