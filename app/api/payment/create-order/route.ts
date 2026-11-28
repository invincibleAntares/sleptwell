import crypto from "crypto";
import { NextResponse } from "next/server";
import { calculateOrderInPaise } from "@/lib/server/catalog";
import {
  createOrderRecord,
  getOrderByIdempotencyKey,
  setOrderRazorpayId,
  type OrderAddress,
  type OrderRecord,
} from "@/lib/server/db";
import { getAppOptions, getRazorpayConfig } from "@/lib/server/env";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

function validateAddress(addr: Partial<OrderAddress>): string | null {
  if (!addr.name || addr.name.trim().length < 2) return "Please enter your full name.";
  if (!addr.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr.email.trim()))
    return "Please enter a valid email address.";
  if (!addr.phone || !/^[6-9]\d{9}$/.test(addr.phone.replace(/\D/g, "")))
    return "Please enter a valid 10-digit Indian mobile number.";
  if (!addr.addressLine || addr.addressLine.trim().length < 5)
    return "Please enter your street address.";
  if (!addr.pincode || !/^\d{6}$/.test(addr.pincode.trim()))
    return "Please enter a valid 6-digit pincode.";
  if (!addr.city || addr.city.trim().length < 2) return "Please enter your city.";
  if (!addr.state || addr.state.trim().length < 2) return "Please enter your state.";
  return null;
}

function generateOrderId(): string {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SW-${d}-${rand}`;
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`create-order:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  let body: {
    items?: { id: string; variant?: string; quantity: number }[];
    couponCode?: string | null;
    idempotencyKey?: string | null;
    address?: Partial<OrderAddress>;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const addressError = validateAddress(body.address ?? {});
  if (addressError) {
    return NextResponse.json({ error: addressError }, { status: 400 });
  }

  const { isProd } = getAppOptions();
  const { keyId, keySecret, hasValidKeys } = getRazorpayConfig();

  if (isProd && !hasValidKeys) {
    return NextResponse.json(
      { error: "Payment gateway is not configured for production." },
      { status: 500 }
    );
  }

  const rawIdemKey =
    (body.idempotencyKey || req.headers.get("x-idempotency-key") || "").trim().slice(0, 128) || null;

  if (rawIdemKey) {
    const existing = await getOrderByIdempotencyKey(rawIdemKey);
    if (existing) {
      if (existing.status === "PAID") {
        return NextResponse.json(
          { error: "This order has already been paid.", alreadyPaid: true, our_order_id: existing.orderId },
          { status: 409 }
        );
      }
      if (existing.razorpayOrderId && (existing.status === "CREATED" || existing.status === "FAILED")) {
        const isSim = existing.razorpayOrderId.startsWith("order_sim_");
        return NextResponse.json({
          mode: isSim ? "simulated_test" : "razorpay",
          key_id: isSim ? "rzp_test_SIMULATED" : keyId,
          razorpay_order_id: existing.razorpayOrderId,
          amount: existing.totalPaise,
          currency: "INR",
          our_order_id: existing.orderId,
          idempotentReuse: true,
          prefill: {
            name: existing.address.name,
            email: existing.address.email,
            contact: existing.address.phone,
          },
        });
      }
    }
  }

  let totals;
  try {
    totals = calculateOrderInPaise({
      items: body.items ?? [],
      couponCode: body.couponCode,
      paymentMethod: "online",
      codEnabled: false,
      codFeeInr: 0,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid cart items." },
      { status: 400 }
    );
  }

  const ourOrderId = generateOrderId();
  const now = new Date().toISOString();
  const rawLat = typeof body.address?.lat === "number" && Number.isFinite(body.address.lat)
    ? body.address.lat
    : null;
  const rawLng = typeof body.address?.lng === "number" && Number.isFinite(body.address.lng)
    ? body.address.lng
    : null;
  const validLat = rawLat !== null && rawLat >= -90 && rawLat <= 90 ? Number(rawLat.toFixed(6)) : null;
  const validLng = rawLng !== null && rawLng >= -180 && rawLng <= 180 ? Number(rawLng.toFixed(6)) : null;

  const cleanAddress: OrderAddress = {
    name: body.address!.name!.trim(),
    email: body.address!.email!.trim().toLowerCase(),
    phone: body.address!.phone!.replace(/\D/g, ""),
    addressLine: body.address!.addressLine!.trim(),
    pincode: body.address!.pincode!.trim(),
    city: body.address!.city!.trim(),
    state: body.address!.state!.trim(),
    ...(validLat !== null && validLng !== null ? { lat: validLat, lng: validLng } : {}),
  };

  // Online Razorpay Flow: Save CREATED first
  const pendingOrder: OrderRecord = {
    orderId: ourOrderId,
    idempotencyKey: rawIdemKey,
    status: "CREATED",
    paymentMethod: "online",
    items: totals.items,
    subtotalPaise: totals.subtotalPaise,
    discountPaise: totals.discountPaise,
    couponCode: totals.couponCode,
    shippingPaise: totals.shippingPaise,
    codFeePaise: 0,
    totalPaise: totals.totalPaise,
    address: cleanAddress,
    trackingStage: "Placed",
    estimatedDelivery: "1–3 business days",
    postPaymentDone: false,
    createdAt: now,
    updatedAt: now,
  };
  await createOrderRecord(pendingOrder);

  let razorpayOrderId = `order_sim_${crypto.randomBytes(6).toString("hex")}`;
  let mode: "razorpay" | "simulated_test" = "simulated_test";

  if (hasValidKeys) {
    try {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: totals.totalPaise,
          currency: "INR",
          receipt: ourOrderId.slice(0, 40),
          notes: {
            our_order_id: ourOrderId,
            customer_email: cleanAddress.email,
            coupon_code: totals.couponCode || "none",
          },
        }),
      });
      if (!rzpRes.ok) {
        return NextResponse.json(
          { error: "Unable to initiate payment gateway. Please try again." },
          { status: 502 }
        );
      }
      const rzpData = (await rzpRes.json()) as { id: string };
      razorpayOrderId = rzpData.id;
      mode = "razorpay";
    } catch {
      return NextResponse.json(
        { error: "Payment gateway connection failed. Please try again." },
        { status: 502 }
      );
    }
  }

  await setOrderRazorpayId(ourOrderId, razorpayOrderId);

  return NextResponse.json({
    mode,
    key_id: hasValidKeys ? keyId : "rzp_test_SIMULATED",
    razorpay_order_id: razorpayOrderId,
    amount: totals.totalPaise,
    currency: "INR",
    our_order_id: ourOrderId,
    prefill: {
      name: cleanAddress.name,
      email: cleanAddress.email,
      contact: cleanAddress.phone,
    },
  });
}
