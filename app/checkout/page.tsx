"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BRAND, IMAGES, PRODUCT, formatINR } from "@/lib/config";
import { STORAGE_BUYNOW_KEY, useStore, type CartItem } from "@/components/StoreProvider";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: () => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, couponCode, applyCoupon, removeCoupon, clearCart, showToast } = useStore();

  const [buyNowItems, setBuyNowItems] = useState<CartItem[] | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("online");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [failedOrderRetry, setFailedOrderRetry] = useState<{
    key_id: string;
    razorpay_order_id: string;
    amount: number;
    currency: string;
    our_order_id: string;
    prefill: { name: string; email: string; contact: string };
  } | null>(null);

  const [simModalOrder, setSimModalOrder] = useState<{
    our_order_id: string;
    amount: number;
  } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (window.location.search.includes("mode=buynow")) {
          const raw = window.localStorage.getItem(STORAGE_BUYNOW_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as CartItem[];
            if (Array.isArray(parsed) && parsed.length > 0) setBuyNowItems(parsed);
          }
        }
      } catch {
        // Ignore
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const activeItems = buyNowItems ?? cart;
  const subtotal = activeItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discountAmount =
    couponCode === BRAND.couponCode && subtotal > 0
      ? Math.round(subtotal * BRAND.couponDiscountRate)
      : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingFee =
    subtotal === 0 ? 0 : subtotal >= BRAND.freeShippingThreshold ? 0 : BRAND.shippingFee;
  const codFee = paymentMethod === "cod" && BRAND.codEnabled ? BRAND.codFee : 0;
  const grandTotal = afterDiscount + shippingFee + codFee;

  const openRazorpayModal = async (orderData: {
    key_id: string;
    razorpay_order_id: string;
    amount: number;
    currency: string;
    our_order_id: string;
    prefill: { name: string; email: string; contact: string };
  }) => {
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      setError("Could not load Razorpay Checkout. Please check your connection.");
      setSubmitting(false);
      return;
    }

    const rzp = new window.Razorpay({
      key: orderData.key_id,
      amount: orderData.amount,
      currency: orderData.currency,
      order_id: orderData.razorpay_order_id,
      name: BRAND.name,
      description: PRODUCT.name,
      image: IMAGES.mainProduct,
      prefill: orderData.prefill,
      theme: { color: "#7A5A3E" },
      notes: { our_order_id: orderData.our_order_id },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        setConfirming(true);
        const verifyRes = await fetch("/api/payment/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: orderData.our_order_id, ...response }),
        });
        if (verifyRes.ok) {
          if (!buyNowItems) clearCart();
          router.push(`/order-success?orderId=${encodeURIComponent(orderData.our_order_id)}`);
        } else {
          router.push(`/order-failed?orderId=${encodeURIComponent(orderData.our_order_id)}`);
        }
      },
      modal: {
        ondismiss: () => {
          setSubmitting(false);
          showToast("No worries, your cart is saved. Ready when you are.");
        },
      },
    });

    rzp.on("payment.failed", () => {
      setSubmitting(false);
      setFailedOrderRetry(orderData);
      setError("Payment didn't go through. You can try again below without losing your order.");
    });

    rzp.open();
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFailedOrderRetry(null);

    if (activeItems.length === 0) {
      setError("Your bag is empty. Add a pillow before checking out.");
      return;
    }
    if (!/^\d{6}$/.test(pincode.trim())) {
      setError("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, ""))) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: activeItems.map((i) => ({ id: i.id, variant: i.variant, quantity: i.quantity })),
          couponCode,
          paymentMethod,
          address: { name, email, phone, addressLine, pincode, city, state: stateName },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong creating your order.");
        setSubmitting(false);
        return;
      }

      if (data.mode === "cod") {
        if (!buyNowItems) clearCart();
        router.push(`/order-success?orderId=${encodeURIComponent(data.our_order_id)}`);
        return;
      }

      if (data.mode === "simulated_test") {
        setSimModalOrder({ our_order_id: data.our_order_id, amount: data.amount });
        setSubmitting(false);
        return;
      }

      await openRazorpayModal(data);
    } catch {
      setError("Network error while connecting to checkout. Please try again.");
      setSubmitting(false);
    }
  };

  const handleSimulatedOutcome = async (outcome: "success" | "failed") => {
    if (!simModalOrder) return;
    setConfirming(true);
    const res = await fetch("/api/payment/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: simModalOrder.our_order_id,
        simulatedOutcome: outcome,
      }),
    });
    if (outcome === "success" && res.ok) {
      if (!buyNowItems) clearCart();
      router.push(`/order-success?orderId=${encodeURIComponent(simModalOrder.our_order_id)}`);
    } else {
      router.push(`/order-failed?orderId=${encodeURIComponent(simModalOrder.our_order_id)}`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="mb-8">
        <Link href="/product" className="text-xs text-brown hover:text-espresso underline">
          &larr; Back to Pillow
        </Link>
        <h1 className="font-serif text-4xl font-medium text-espresso mt-2">Checkout</h1>
      </div>

      {confirming ? (
        <div className="p-12 rounded-2xl bg-white-warm border border-sand text-center space-y-3">
          <p className="font-serif text-3xl text-espresso">Confirming your payment...</p>
          <p className="text-sm text-brown">Please hold on a moment while we verify with Razorpay.</p>
        </div>
      ) : activeItems.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white-warm border border-sand text-center space-y-4">
          <p className="font-serif text-2xl text-espresso">Your bag is empty</p>
          <Link
            href="/product"
            className="inline-flex min-h-[46px] px-7 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold items-center"
          >
            See the Pillow
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl bg-white-warm border border-sand space-y-4">
              <h2 className="font-serif text-2xl text-espresso">Contact &amp; Shipping</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
                />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
                />
              </div>

              <input
                required
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="10-digit Indian Mobile Number"
                className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
              />

              <input
                required
                type="text"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="House / Flat, Street, Landmark"
                className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Pincode (6 digits)"
                  className="min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
                />
                <input
                  required
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
                />
                <input
                  required
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State"
                  className="min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
                />
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white-warm border border-sand space-y-3">
              <h2 className="font-serif text-2xl text-espresso">Payment Method</h2>
              <label className="flex items-center justify-between p-4 rounded-xl border border-sand bg-cream cursor-pointer">
                <span className="flex items-center gap-3 text-sm font-medium text-espresso">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "online"}
                    onChange={() => setPaymentMethod("online")}
                    className="accent-espresso"
                  />
                  Pay online (UPI / Card / Netbanking)
                </span>
                <span className="text-xs text-moss font-medium">No extra fee</span>
              </label>

              {BRAND.codEnabled && (
                <label className="flex items-center justify-between p-4 rounded-xl border border-sand bg-cream cursor-pointer">
                  <span className="flex items-center gap-3 text-sm font-medium text-espresso">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="accent-espresso"
                    />
                    Cash on Delivery (COD)
                  </span>
                  <span className="text-xs text-brown">+{formatINR(BRAND.codFee)} COD fee</span>
                </label>
              )}
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-clay/10 border border-clay/30 text-xs text-clay flex items-center justify-between gap-3">
                <span>{error}</span>
                {failedOrderRetry && (
                  <button
                    type="button"
                    onClick={() => openRazorpayModal(failedOrderRetry)}
                    className="shrink-0 px-4 py-1.5 rounded-full bg-espresso text-cream font-medium cursor-pointer"
                  >
                    Try again
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[52px] rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.14em] font-semibold hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? "Opening Checkout..."
                : paymentMethod === "cod"
                ? `Place COD Order · ${formatINR(grandTotal)}`
                : `Pay ${formatINR(grandTotal)} Securely`}
            </button>

            <div className="text-center space-y-2 pt-1">
              <p className="text-xs text-brown">
                Secure payments by <strong>Razorpay</strong> · UPI · Visa · Mastercard · RuPay
              </p>
              <p className="text-[11px] text-brown/80 flex flex-wrap justify-center gap-3">
                <Link href="/refund-policy" className="underline hover:text-espresso">
                  Refund Policy
                </Link>
                <Link href="/shipping-policy" className="underline hover:text-espresso">
                  Shipping Policy
                </Link>
                <Link href="/privacy-policy" className="underline hover:text-espresso">
                  Privacy Policy
                </Link>
              </p>
            </div>
          </form>

          <aside className="lg:col-span-5 p-6 rounded-2xl bg-white-warm border border-sand space-y-5">
            <h2 className="font-serif text-2xl text-espresso">Order Summary</h2>
            <div className="space-y-3">
              {activeItems.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover bg-beige border border-sand shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-espresso truncate">{item.name}</p>
                      <p className="text-xs text-brown">
                        {item.variant} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium text-espresso shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-sand">
              {couponCode ? (
                <div className="flex items-center justify-between text-xs text-moss">
                  <span>{couponCode} applied (10% off)</span>
                  <button type="button" onClick={removeCoupon} className="underline cursor-pointer">
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (SLEEP10)"
                    className="flex-1 min-h-[40px] px-3.5 rounded-full border border-sand bg-cream text-xs text-espresso focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => applyCoupon(couponInput)}
                    className="min-h-[40px] px-4 rounded-full border border-espresso text-xs font-medium text-espresso hover:bg-beige cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-1.5 text-sm pt-3 border-t border-sand">
              <div className="flex justify-between text-brown">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-moss font-medium">
                  <span>Discount ({couponCode})</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-brown">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? "Free" : formatINR(shippingFee)}</span>
              </div>
              {codFee > 0 && (
                <div className="flex justify-between text-brown">
                  <span>COD Handling Fee</span>
                  <span>{formatINR(codFee)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-sand font-semibold text-base text-espresso">
                <span>Total</span>
                <span>{formatINR(grandTotal)}</span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {simModalOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Razorpay Test Mode Simulator"
        >
          <div className="fixed inset-0 bg-espresso/50 backdrop-blur-xs" />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-cream border border-sand p-6 sm:p-8 shadow-2xl space-y-4 text-center">
            <p className="text-xs uppercase tracking-[0.12em] text-caramel font-semibold">
              Razorpay Test Mode
            </p>
            <h2 className="font-serif text-2xl text-espresso">
              Simulate Payment · {formatINR(Math.round(simModalOrder.amount / 100))}
            </h2>
            <p className="text-xs text-brown leading-relaxed">
              Add your real Razorpay Test Keys in <code>.env.local</code> to launch the live
              Razorpay popup. For now, test either outcome below:
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleSimulatedOutcome("success")}
                className="min-h-[46px] rounded-full bg-espresso text-cream text-xs font-semibold hover:bg-brown cursor-pointer"
              >
                Simulate Paid
              </button>
              <button
                type="button"
                onClick={() => handleSimulatedOutcome("failed")}
                className="min-h-[46px] rounded-full border border-clay text-clay text-xs font-semibold hover:bg-clay/10 cursor-pointer"
              >
                Simulate Failed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
