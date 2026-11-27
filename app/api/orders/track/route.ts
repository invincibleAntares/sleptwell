import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/server/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderId = (searchParams.get("orderId") || "").trim().toUpperCase();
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

  const emailMatches = order.address.email.toLowerCase() === contact;
  const phoneMatches = order.address.phone === contact.replace(/\D/g, "");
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
    estimatedDelivery: order.estimatedDelivery,
    city: order.address.city,
    state: order.address.state,
    items: order.items,
    total: Math.round(order.totalPaise / 100),
    createdAt: order.createdAt,
  });
}
