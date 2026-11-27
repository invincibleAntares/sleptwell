"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BRAND, formatINR } from "@/lib/config";
import { useStore } from "@/components/StoreProvider";
import { CloseIcon, TagIcon } from "@/components/Icons";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    subtotal,
    couponCode,
    discountAmount,
    shippingFee,
    total,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    goToCheckout,
  } = useStore();

  const [codeInput, setCodeInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  useEffect(() => {
    if (!isCartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, BRAND.freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / BRAND.freeShippingThreshold) * 100));

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(codeInput);
    setCouponFeedback(res);
    if (res.ok) setCodeInput("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-espresso/40 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />
      <aside className="relative z-10 w-full max-w-md h-full bg-cream border-l border-sand flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-sand flex items-center justify-between bg-white-warm">
          <div>
            <h2 className="font-serif text-2xl font-medium text-espresso">Your Bag</h2>
            <p className="text-xs text-brown tracking-wide">
              30-night sleep trial · Easy 7-day returns
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-beige text-espresso transition-colors cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 bg-beige border-b border-sand">
          <p className="text-xs text-espresso font-medium mb-1.5">
            {subtotal === 0
              ? `Free shipping on orders over ${formatINR(BRAND.freeShippingThreshold)}`
              : remainingForFreeShipping > 0
              ? `Add ${formatINR(remainingForFreeShipping)} more for free shipping`
              : "Nice — your order ships free across India"}
          </p>
          <div className="w-full h-1.5 rounded-full bg-sand overflow-hidden">
            <div
              className="h-full bg-caramel rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-serif text-2xl text-espresso mb-2">Your bag&apos;s empty for now.</p>
              <p className="text-sm text-brown mb-6 max-w-xs">
                Take a look at our Japanese-style neck-support pillow when you&apos;re ready.
              </p>
              <Link
                href="/product"
                onClick={closeCart}
                className="px-6 py-3 rounded-full bg-espresso text-cream text-sm font-medium hover:bg-brown transition-colors"
              >
                See the Pillow
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 p-3.5 rounded-2xl bg-white-warm border border-sand/80 shadow-[0_4px_16px_rgba(59,42,32,0.04)]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover bg-beige shrink-0 border border-sand/60"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-medium text-sm text-espresso truncate">{item.name}</h3>
                      <p className="text-xs text-brown mt-0.5">{item.variant}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remove ${item.name}`}
                      className="text-xs text-brown hover:text-clay underline underline-offset-2 shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-full border border-sand bg-cream">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, -1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-espresso hover:bg-beige rounded-l-full cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-2.5 text-xs font-medium text-espresso">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-espresso hover:bg-beige rounded-r-full cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <p className="text-sm font-medium text-espresso">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-sand bg-white-warm px-6 py-5 space-y-4">
            <div>
              {couponCode ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-moss/10 border border-moss/30 text-moss text-xs">
                  <span className="flex items-center gap-2 font-medium">
                    <TagIcon className="w-4 h-4" />
                    {couponCode} applied: 10% off
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removeCoupon();
                      setCouponFeedback(null);
                    }}
                    className="underline hover:text-espresso cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Got a code? Try SLEEP10"
                    aria-label="Coupon code"
                    className="flex-1 min-h-[42px] px-3.5 rounded-full border border-sand bg-cream text-sm text-espresso placeholder:text-brown/60 focus:border-caramel focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] px-5 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.1em] font-medium hover:bg-espresso hover:text-cream transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponFeedback && !couponCode && (
                <p className={`mt-1.5 text-xs ${couponFeedback.ok ? "text-moss" : "text-clay"}`}>
                  {couponFeedback.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5 text-sm">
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
              <div className="flex justify-between pt-2 border-t border-sand text-base font-medium text-espresso">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => goToCheckout()}
              className="w-full min-h-[48px] rounded-full bg-espresso text-cream text-sm font-medium tracking-wide hover:bg-brown transition-all duration-250 hover:-translate-y-0.5 cursor-pointer"
            >
              Continue to Checkout · {formatINR(total)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
