import { NextResponse } from "next/server";
import { createOrderAccessToken } from "@/lib/server/adminAuth";
import { getOrderById, updateOrderFulfillment } from "@/lib/server/db";
import { getAppOptions, getRazorpayConfig } from "@/lib/server/env";
import { runPostPaymentOnce } from "@/lib/server/postPayment";

export async function POST(req: Request) {
  let body: { orderId?: string; switchToCod?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const orderId = (body.orderId || "").trim();
  if (!orderId) {
    return NextResponse.json({ error: "Order ID is required." }, { status: 400 });
  }

  const order = await getOrderById(orderId);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (order.status === "PAID" || order.status === "PENDING_COD") {
    return NextResponse.json({
      mode: order.paymentMethod === "cod" ? "cod" : "already_paid",
      our_order_id: order.orderId,
    });
  }

  const { codEnabled } = getAppOptions();
  if (body.switchToCod) {
    if (!codEnabled) {
      return NextResponse.json({ error: "Cash on Delivery is currently disabled." }, { status: 400 });
    }
    const updated = await updateOrderFulfillment({
      orderId: order.orderId,
      status: "PENDING_COD",
    });
    if (updated) {
      await runPostPaymentOnce(updated);
    }
    return NextResponse.json({
      mode: "cod",
      our_order_id: order.orderId,
      order_token: createOrderAccessToken(order.orderId),
    });
  }

  if (!order.razorpayOrderId) {
    return NextResponse.json(
      { error: "Cannot retry this order directly. Please place a fresh order from checkout." },
      { status: 400 }
    );
  }

  const { keyId } = getRazorpayConfig();
  const isSim = order.razorpayOrderId.startsWith("order_sim_");

  return NextResponse.json({
    mode: isSim ? "simulated_test" : "razorpay",
    key_id: isSim ? "rzp_test_SIMULATED" : keyId,
    razorpay_order_id: order.razorpayOrderId,
    amount: order.totalPaise,
    currency: "INR",
    our_order_id: order.orderId,
  });
}

