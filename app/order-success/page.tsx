"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatINR } from "@/lib/config";
import { trackPurchaseOnce } from "@/lib/metaPixel";
import { CheckIcon } from "@/components/Icons";

interface OrderSummary {
  orderId: string;
  total: number;
  status: string;
  paymentMethod: string;
  estimatedDelivery: string;
  city: string;
  state: string;
  items: { name: string; variant: string; quantity: number; lineTotal: number }[];
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "";
  const token = searchParams.get("token") || "";
  const [order, setOrder] = useState<OrderSummary | null>(null);

  useEffect(() => {
    if (!orderId || !token) return;
    fetch(`/api/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(token)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: OrderSummary | null) => {
        if (data) {
          setOrder(data);
          trackPurchaseOnce(data);
        }
      })
      .catch(() => {});
  }, [orderId, token]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 lg:py-24 space-y-8">
      <div className="p-8 sm:p-10 rounded-2xl bg-white-warm border border-sand shadow-[0_10px_30px_rgba(59,42,32,0.06)] text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-moss/15 text-moss flex items-center justify-center mx-auto">
          <CheckIcon className="w-6 h-6" />
        </div>
        <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
          Order Confirmed
        </p>
        <h1 className="font-serif text-4xl font-medium text-espresso">
          Thank you for your order
        </h1>
        {orderId && (
          <p className="text-sm text-brown">
            Order ID: <strong className="text-espresso">{orderId}</strong>
          </p>
        )}

        {order && (
          <div className="text-left p-5 rounded-xl bg-beige/70 border border-sand space-y-2 text-sm mt-4">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="font-medium">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-sand font-semibold text-espresso">
              <span>Total ({order.paymentMethod === "cod" ? "COD" : "Paid"})</span>
              <span>{formatINR(order.total)}</span>
            </div>
            <p className="text-xs text-brown pt-1">
              Shipping to {order.city}, {order.state} · Estimated delivery:{" "}
              {order.estimatedDelivery}
            </p>
          </div>
        )}

        <div className="text-left pt-4 space-y-2 text-sm text-brown">
          <p className="font-medium text-espresso">What happens next</p>
          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
            <li>We&apos;ve emailed your confirmation and GST invoice summary.</li>
            <li>Your pillow ships within 24 hours with a live tracking link.</li>
            <li>Your 30-night sleep trial begins the day it arrives.</li>
          </ul>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-4">
          {orderId && token && (
            <a
              href={`/api/orders/${encodeURIComponent(orderId)}/invoice?token=${encodeURIComponent(token)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-6 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center hover:bg-beige"
            >
              View Invoice
            </a>
          )}
          <Link
            href="/track-order"
            className="min-h-[44px] px-6 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center hover:bg-brown"
          >
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-brown">Loading order...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}

