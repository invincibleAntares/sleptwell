import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/server/adminAuth";
import { listAllOrders } from "@/lib/server/db";

export async function GET(req: Request) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await listAllOrders();

  const summary = {
    totalOrders: orders.length,
    activeRevenueInr: Math.round(
      orders
        .filter((o) => o.status === "PAID" || o.status === "PENDING_COD")
        .reduce((sum, o) => sum + (Number(o.totalPaise) || 0), 0) / 100
    ),
    pendingCodCount: orders.filter((o) => o.status === "PENDING_COD").length,
    paidCount: orders.filter((o) => o.status === "PAID").length,
    deliveredCount: orders.filter((o) => o.trackingStage === "Delivered").length,
  };

  return NextResponse.json({ orders, summary });
}

