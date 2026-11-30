"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BRAND } from "@/lib/config";

function OrderFailedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState("");

  const handleSwitchToCod = async () => {
    if (!orderId) return;
    setError("");
    setSwitching(true);
    try {
      const res = await fetch("/api/payment/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, switchToCod: true }),
      });
      const data = (await res.json()) as {
        mode?: string;
        our_order_id?: string;
        order_token?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Could not switch order to Cash on Delivery.");
        setSwitching(false);
        return;
      }
      const tokenParam = data.order_token
        ? `&token=${encodeURIComponent(data.order_token)}`
        : "";
      router.push(`/order-success?orderId=${encodeURIComponent(data.our_order_id || orderId)}${tokenParam}`);
    } catch {
      setError("Network hiccup. Please try again.");
      setSwitching(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
      <p className="text-xs uppercase tracking-[0.12em] text-clay font-medium">
        Payment Not Completed
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl font-medium text-espresso">
        Your payment didn&apos;t go through
      </h1>
      <p className="text-sm text-brown leading-relaxed">
        No money was captured for {orderId ? `order ${orderId}` : "this attempt"}. Your shipping
        details and bag are still saved whenever you&apos;d like to complete your order
        {BRAND.codEnabled ? " with Cash on Delivery" : ""}.
      </p>
      {error && <p className="text-xs text-clay">{error}</p>}
      <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
        {orderId && BRAND.codEnabled && (
          <button
            type="button"
            disabled={switching}
            onClick={handleSwitchToCod}
            className="min-h-[48px] px-8 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center hover:bg-brown cursor-pointer disabled:opacity-60"
          >
            {switching ? "Confirming COD..." : "Complete via Cash on Delivery"}
          </button>
        )}
        <Link
          href="/checkout"
          className="min-h-[48px] px-8 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center hover:bg-beige"
        >
          Back to Checkout
        </Link>
        <Link
          href="/contact"
          className="min-h-[48px] px-8 rounded-full border border-sand text-brown text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center hover:bg-beige"
        >
          Need Help?
        </Link>
      </div>
    </div>
  );
}

export default function OrderFailedPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-brown">Loading...</div>}>
      <OrderFailedContent />
    </Suspense>
  );
}
