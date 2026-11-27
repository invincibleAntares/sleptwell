"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BRAND, PRODUCT } from "@/lib/config";
import { useStore } from "@/components/StoreProvider";
import { CloseIcon, SearchIcon } from "@/components/Icons";

export function GlobalModals() {
  const {
    showToast,
    isSearchOpen,
    closeSearch,
    isAccountOpen,
    closeAccount,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isSearchOpen) closeSearch();
        if (isAccountOpen) closeAccount();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, isAccountOpen, closeSearch, closeAccount]);

  const quickLinks = [
    { label: PRODUCT.name, href: "/product" },
    { label: "Our Story (About SleptWell)", href: "/about" },
    { label: "Track Your Order", href: "/track-order" },
    { label: "Frequently Asked Questions", href: "/faq" },
    { label: "Shipping & Delivery Policy", href: "/shipping-policy" },
    { label: "30-Night Trial & Refund Policy", href: "/refund-policy" },
    { label: "Contact Support", href: "/contact" },
  ].filter((item) => item.label.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <>
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Search ${BRAND.name}`}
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
                placeholder="Search pillow, shipping, track order, FAQ..."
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
                <li className="py-4 text-center text-sm text-brown">
                  Nothing matched that. Try &ldquo;pillow&rdquo;, &ldquo;track&rdquo;, or
                  &ldquo;returns&rdquo;.
                </li>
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

      {isAccountOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${BRAND.name} Account`}
        >
          <div className="fixed inset-0 bg-espresso/40 backdrop-blur-xs" onClick={closeAccount} />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-cream border border-sand p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-sand">
              <h2 className="font-serif text-2xl font-medium text-espresso">
                {BRAND.name} Orders
              </h2>
              <button
                type="button"
                onClick={closeAccount}
                aria-label="Close account modal"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-beige text-espresso cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <p className="text-sm text-brown">
                Need to check where your pillow is, or sign in for order updates?
              </p>
              <Link
                href="/track-order"
                onClick={closeAccount}
                className="w-full min-h-[46px] rounded-full border border-espresso text-espresso text-sm font-medium flex items-center justify-center hover:bg-beige transition-colors"
              >
                Track an Existing Order
              </Link>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  closeAccount();
                  showToast("If you have an order with us, check your inbox for updates.", "success");
                }}
                className="space-y-3 pt-2 border-t border-sand"
              >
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
        </div>
      )}
    </>
  );
}
