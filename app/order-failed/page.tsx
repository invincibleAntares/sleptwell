"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function OrderFailedContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
      <p className="text-xs uppercase tracking-[0.12em] text-clay font-medium">
        Payment Not Completed
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl font-medium text-espresso">
        Your payment didn&apos;t go through
      </h1>
      <p className="text-sm text-brown leading-relaxed">
        No money was captured for {orderId ? `order ${orderId}` : "this attempt"}. Your bag is
        still saved whenever you&apos;d like to try again, or switch to Cash on Delivery.
      </p>
      <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
        <Link
          href="/checkout"
          className="min-h-[48px] px-8 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center hover:bg-brown"
        >
          Try Again
        </Link>
        <Link
          href="/contact"
          className="min-h-[48px] px-8 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center hover:bg-beige"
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

