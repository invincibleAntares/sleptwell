import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/server/db";
import { getRazorpayConfig } from "@/lib/server/env";

export async function POST(req: Request) {
  const expected = process.env.ADMIN_PASSWORD || "change_me";
  const provided = req.headers.get("x-admin-password") || "";
  if (provided !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { orderId?: string; amountPaise?: number; reason?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const order = body.orderId ? await getOrderById(body.orderId) : null;
  if (!order || !order.razorpayPaymentId) {
    return NextResponse.json({ error: "Paid order not found." }, { status: 404 });
  }

  const { keyId, keySecret, hasValidKeys } = getRazorpayConfig();
  if (!hasValidKeys) {
    return NextResponse.json(
      { error: "Configure live or test Razorpay keys to issue refunds." },
      { status: 400 }
    );
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const refundPayload: Record<string, unknown> = {
    notes: { reason: body.reason || "Customer request", our_order_id: order.orderId },
  };
  if (typeof body.amountPaise === "number" && body.amountPaise > 0) {
    refundPayload.amount = Math.round(body.amountPaise);
  }

  const res = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(order.razorpayPaymentId)}/refund`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(refundPayload),
    }
  );

  if (!res.ok) {
    return NextResponse.json({ error: "Razorpay refund request failed." }, { status: 502 });
  }

  const refundData = await res.json();
  return NextResponse.json({ ok: true, refund: refundData });
}

