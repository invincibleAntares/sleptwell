import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/server/db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = await getOrderById(id);

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({
    orderId: order.orderId,
    items: order.items.map((i) => ({
      name: i.name,
      variant: i.variant,
      quantity: i.quantity,
      lineTotal: Math.round(i.line_total_paise / 100),
    })),
    subtotal: Math.round(order.subtotalPaise / 100),
    couponCode: order.couponCode,
    discountAmount: Math.round(order.discountPaise / 100),
    shippingFee: Math.round(order.shippingPaise / 100),
    codFee: Math.round(order.codFeePaise / 100),
    total: Math.round(order.totalPaise / 100),
    paymentMethod: order.paymentMethod,
    status: order.status,
    trackingStage: order.trackingStage,
    estimatedDelivery: order.estimatedDelivery,
    city: order.address.city,
    state: order.address.state,
    createdAt: order.createdAt,
  });
}
