import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/server/adminAuth";
import {
  getOrderById,
  updateOrderFulfillment,
  type OrderStatus,
  type TrackingStage,
} from "@/lib/server/db";
import { sendOrderStatusEmail } from "@/lib/server/email";

const VALID_STAGES: TrackingStage[] = [
  "Placed",
  "Packed",
  "Shipped",
  "Out for delivery",
  "Delivered",
];

const VALID_STATUSES: OrderStatus[] = [
  "CREATED",
  "PAID",
  "FAILED",
  "PENDING_COD",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
  "CANCELLED",
];

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await getOrderById(id);
  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  let body: {
    trackingStage?: TrackingStage;
    trackingUrl?: string | null;
    status?: OrderStatus;
    notifyCustomer?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.trackingStage && !VALID_STAGES.includes(body.trackingStage)) {
    return NextResponse.json({ error: "Invalid tracking stage" }, { status: 400 });
  }
  if (body.status && !VALID_STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Invalid order status" }, { status: 400 });
  }

  const cleanUrl =
    typeof body.trackingUrl === "string"
      ? body.trackingUrl.trim().slice(0, 500) || null
      : body.trackingUrl === null
      ? null
      : undefined;

  const updated = await updateOrderFulfillment({
    orderId: id,
    trackingStage: body.trackingStage,
    trackingUrl: cleanUrl,
    status: body.status,
  });

  if (!updated) {
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }

  const stageChanged = Boolean(body.trackingStage && body.trackingStage !== existing.trackingStage);
  if (body.notifyCustomer !== false && stageChanged) {
    await sendOrderStatusEmail(updated);
  }

  return NextResponse.json({ ok: true, order: updated, emailed: stageChanged && body.notifyCustomer !== false });
}

