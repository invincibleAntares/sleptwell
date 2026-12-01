import { NextResponse } from "next/server";
import { createOrderAccessToken } from "@/lib/server/adminAuth";
import { getOrderById } from "@/lib/server/db";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

export async function GET(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`track-order:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Too many tracking requests. Please wait a minute." },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(req.url);
  const orderId = (searchParams.get("orderId") || "").trim().replace(/^#/, "").toUpperCase();
  const contact = (searchParams.get("contact") || "").trim().toLowerCase();

  if (!orderId || !contact) {
    return NextResponse.json(
      { error: "Please enter both your Order ID and email or phone number." },
      { status: 400 }
    );
  }

  const order = await getOrderById(orderId);
  if (!order) {
    return NextResponse.json(
      { error: "We couldn't find an order with that ID. Mind double-checking it?" },
      { status: 404 }
    );
  }

  const orderEmail = (order.address?.email || "").trim().toLowerCase();
  const orderPhone = (order.address?.phone || "").replace(/\D/g, "");
  const contactDigits = contact.replace(/\D/g, "");

  const emailMatches = Boolean(orderEmail) && orderEmail === contact;
  const phoneMatches =
    Boolean(orderPhone) &&
    contactDigits.length >= 10 &&
    orderPhone.slice(-10) === contactDigits.slice(-10);

  if (!emailMatches && !phoneMatches) {
    return NextResponse.json(
      { error: "That email or phone number doesn't match this order." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    orderId: order.orderId,
    status: order.status,
    trackingStage: order.trackingStage,
    trackingUrl: order.trackingUrl ?? null,
    estimatedDelivery: order.estimatedDelivery,
    city: order.address.city,
    state: order.address.state,
    items: order.items,
    total: Math.round(order.totalPaise / 100),
    createdAt: order.createdAt,
    orderToken: createOrderAccessToken(order.orderId),
  });
}
