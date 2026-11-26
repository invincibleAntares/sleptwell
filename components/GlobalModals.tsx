"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BRAND, UPSELL_PRODUCTS, formatINR } from "@/lib/config";
import { useStore } from "@/components/StoreProvider";
import { CheckIcon, CloseIcon, SearchIcon } from "@/components/Icons";

export function GlobalModals() {
  const {
    isCheckoutOpen,
    closeCheckout,
    checkoutItems,
    cart,
    couponCode,
    clearCart,
    showToast,
    isSearchOpen,
    closeSearch,
    isAccountOpen,
    closeAccount,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const itemsToCheckout = checkoutItems ?? cart;
  const sub = itemsToCheckout.reduce((s, i) => s + i.price * i.quantity, 0);
  const disc =
    couponCode === BRAND.couponCode && sub > 0
      ? Math.round(sub * BRAND.couponDiscountRate)
      : 0;
  const ship = sub === 0 ? 0 : sub >= BRAND.freeShippingThreshold ? 0 : BRAND.shippingFee;
  const grandTotal = Math.max(0, sub - disc) + ship;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isCheckoutOpen) closeCheckout();
        if (isSearchOpen) closeSearch();
        if (isAccountOpen) closeAccount();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCheckoutOpen, isSearchOpen, isAccountOpen, closeCheckout, closeSearch, closeAccount]);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderPlaced(true);
    if (!checkoutItems) {
      clearCart();
    }
    showToast("Order confirmed! Thank you for sleeping with SleepWell.", "success");
  };

  const quickLinks = [
    { label: "SleepWell Japanese Neck-Support Pillow", href: "/product" },
    { label: "Height & Sleep Position Guide", href: "/product#sleep-guide" },
    { label: "Verified Customer Reviews (4.8 ★)", href: "/product#reviews" },
    { label: "Frequently Asked Questions", href: "/product#faq" },
    ...UPSELL_PRODUCTS.map((p) => ({ label: p.name, href: "/product#you-may-also-like" })),
  ].filter((item) => item.label.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <>
      {/* Checkout Placeholder Modal */}
      {isCheckoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Checkout Summary"
        >
          <div
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
            onClick={() => {
              setOrderPlaced(false);
              closeCheckout();
            }}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-cream border border-sand p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-sand">
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-espresso">
                {orderPlaced ? "Order Confirmed" : "Express Checkout"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setOrderPlaced(false);
                  closeCheckout();
                }}
                aria-label="Close checkout"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-beige text-espresso cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {orderPlaced ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-moss/15 text-moss flex items-center justify-center mx-auto">
                  <CheckIcon className="w-6 h-6" />
                </div>
                <p className="font-serif text-2xl text-espresso">
                  Thank you for your order
                </p>
                <p className="text-sm text-brown max-w-sm mx-auto">
                  This is a storefront preview. In production, this step connects to your Razorpay /
                  Cashfree / Shopify checkout.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOrderPlaced(false);
                    closeCheckout();
                  }}
                  className="mt-4 px-8 py-3 rounded-full bg-espresso text-cream text-sm font-medium hover:bg-brown transition-colors cursor-pointer"
                >
                  Continue Browsing
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="mt-5 space-y-5">
                <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                  {itemsToCheckout.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-3 text-sm py-2 border-b border-sand/60"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover bg-beige shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-espresso truncate">{item.name}</p>
                          <p className="text-xs text-brown truncate">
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

                <div className="p-4 rounded-xl bg-beige/70 border border-sand space-y-1.5 text-sm">
                  <div className="flex justify-between text-brown">
                    <span>Subtotal</span>
                    <span>{formatINR(sub)}</span>
                  </div>
                  {disc > 0 && (
                    <div className="flex justify-between text-moss font-medium">
                      <span>Discount ({couponCode})</span>
                      <span>-{formatINR(disc)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-brown">
                    <span>Shipping</span>
                    <span>{ship === 0 ? "Free" : formatINR(ship)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-sand font-medium text-base text-espresso">
                    <span>Total Payable</span>
                    <span>{formatINR(grandTotal)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    type="text"
                    placeholder="Full Name"
                    className="min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Phone (10 digits)"
                    className="min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
                  />
                </div>
                <input
                  required
                  type="text"
                  placeholder="Delivery Address & Pincode"
                  className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
                />

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-full bg-espresso text-cream text-sm font-medium tracking-wide hover:bg-brown transition-colors cursor-pointer"
                >
                  Complete Order · {formatINR(grandTotal)}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Search Modal */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search SleepWell"
        >
          <div className="fixed inset-0 bg-espresso/40 backdrop-blur-xs" onClick={closeSearch} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-cream border border-sand p-5 shadow-2xl">
            <div className="flex items-center gap-3 pb-3 border-b border-sand">
              <SearchIcon className="w-5 h-5 text-brown" />
              <input
                autoFocus
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pillows, sleep guides, FAQ..."
                className="flex-1 bg-transparent text-sm text-espresso placeholder:text-brown/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-beige text-espresso cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
            <ul className="mt-3 space-y-1 max-h-64 overflow-y-auto">
              {quickLinks.length === 0 ? (
                <li className="py-4 text-center text-sm text-brown">No matching results found.</li>
              ) : (
                quickLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={closeSearch}
                      className="block px-3 py-2.5 rounded-xl text-sm text-espresso hover:bg-beige transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Account Modal */}
      {isAccountOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="SleepWell Account"
        >
          <div className="fixed inset-0 bg-espresso/40 backdrop-blur-xs" onClick={closeAccount} />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-cream border border-sand p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-sand">
              <h2 className="font-serif text-2xl font-medium text-espresso">SleepWell Account</h2>
              <button
                type="button"
                onClick={closeAccount}
                aria-label="Close account modal"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-beige text-espresso cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                closeAccount();
                showToast("Magic sign-in link sent to your email.", "success");
              }}
              className="mt-5 space-y-4"
            >
              <p className="text-sm text-brown">
                Sign in to track your 30-night sleep trial, view orders, or manage returns.
              </p>
              <input
                required
                type="email"
                placeholder="Email address"
                className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
              />
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-full bg-espresso text-cream text-sm font-medium hover:bg-brown transition-colors cursor-pointer"
              >
                Send Sign-In Link
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

