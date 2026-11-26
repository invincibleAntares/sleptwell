"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { BRAND } from "@/lib/config";

export interface CartItem {
  key: string; // unique productId + variant
  id: string;
  name: string;
  variant: string;
  price: number;
  image: string;
  quantity: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: "default" | "success" | "error";
}

interface StoreContextValue {
  cart: CartItem[];
  totalItems: number;
  subtotal: number;
  couponCode: string | null;
  discountAmount: number;
  shippingFee: number;
  total: number;
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  isSearchOpen: boolean;
  isAccountOpen: boolean;
  announcementDismissed: boolean;
  toasts: ToastMessage[];
  openCart: () => void;
  closeCart: () => void;
  openCheckout: (overrideItems?: CartItem[]) => void;
  closeCheckout: () => void;
  checkoutItems: CartItem[] | null;
  openSearch: () => void;
  closeSearch: () => void;
  openAccount: () => void;
  closeAccount: () => void;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  dismissAnnouncement: () => void;
  showToast: (text: string, tone?: ToastMessage["tone"]) => void;
  copyCouponCode: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_CART_KEY = "sleepwell_cart_v1";
const STORAGE_COUPON_KEY = "sleepwell_coupon_v1";
const STORAGE_ANNOUNCEMENT_KEY = "sleepwell_announcement_dismissed_v1";

function safeGetStorage(key: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key: string, value: string): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function safeRemoveStorage(key: string): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[] | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Hydrate from localStorage safely
  useEffect(() => {
    const timer = setTimeout(() => {
      const rawCart = safeGetStorage(STORAGE_CART_KEY);
      if (rawCart) {
        try {
          const parsed = JSON.parse(rawCart);
          if (Array.isArray(parsed)) {
            setCart(parsed);
          }
        } catch {
          // Ignore corrupt JSON
        }
      }
      const savedCoupon = safeGetStorage(STORAGE_COUPON_KEY);
      if (savedCoupon && savedCoupon.toUpperCase() === BRAND.couponCode) {
        setCouponCode(BRAND.couponCode);
      }
      const dismissed = safeGetStorage(STORAGE_ANNOUNCEMENT_KEY);
      if (dismissed === "true") {
        setAnnouncementDismissed(true);
      }
      setHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    safeSetStorage(STORAGE_CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  const showToast = useCallback((text: string, tone: ToastMessage["tone"] = "default") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const copyCouponCode = useCallback(() => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText(BRAND.couponCode).catch(() => {});
      }
    } catch {
      // Ignore clipboard fallback
    }
    showToast(`Copied ${BRAND.couponCode}!`, "success");
  }, [showToast]);

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1, openDrawer = true) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.key === item.key);
        if (existing) {
          return prev.map((c) =>
            c.key === item.key ? { ...c, quantity: c.quantity + quantity } : c
          );
        }
        return [...prev, { ...item, quantity }];
      });
      if (openDrawer) {
        setIsCartOpen(true);
      }
      showToast(`Added ${item.name} to bag`, "success");
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((c) => c.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCouponCode(null);
    safeRemoveStorage(STORAGE_COUPON_KEY);
  }, []);

  const applyCoupon = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: "Please enter a coupon code." };
      }
      if (couponCode === normalized) {
        return { ok: false, message: `${BRAND.couponCode} is already applied.` };
      }
      if (normalized === BRAND.couponCode) {
        setCouponCode(BRAND.couponCode);
        safeSetStorage(STORAGE_COUPON_KEY, BRAND.couponCode);
        showToast("SLEEP10 applied: 10% off", "success");
        return { ok: true, message: "SLEEP10 applied: 10% off" };
      }
      return { ok: false, message: "Invalid code. Try SLEEP10 for 10% off." };
    },
    [couponCode, showToast]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode(null);
    safeRemoveStorage(STORAGE_COUPON_KEY);
    showToast("Coupon removed");
  }, [showToast]);

  const dismissAnnouncement = useCallback(() => {
    setAnnouncementDismissed(true);
    safeSetStorage(STORAGE_ANNOUNCEMENT_KEY, "true");
  }, []);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (couponCode === BRAND.couponCode && subtotal > 0) {
      return Math.round(subtotal * BRAND.couponDiscountRate);
    }
    return 0;
  }, [couponCode, subtotal]);

  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingFee =
    subtotal === 0 ? 0 : subtotal >= BRAND.freeShippingThreshold ? 0 : BRAND.shippingFee;
  const total = afterDiscount + shippingFee;

  const openCheckout = useCallback((overrideItems?: CartItem[]) => {
    setCheckoutItems(overrideItems ?? null);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const closeCheckout = useCallback(() => {
    setIsCheckoutOpen(false);
    setCheckoutItems(null);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        cart,
        totalItems,
        subtotal,
        couponCode,
        discountAmount,
        shippingFee,
        total,
        isCartOpen,
        isCheckoutOpen,
        isSearchOpen,
        isAccountOpen,
        announcementDismissed,
        toasts,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        openCheckout,
        closeCheckout,
        checkoutItems,
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        openAccount: () => setIsAccountOpen(true),
        closeAccount: () => setIsAccountOpen(false),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        dismissAnnouncement,
        showToast,
        copyCouponCode,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}

