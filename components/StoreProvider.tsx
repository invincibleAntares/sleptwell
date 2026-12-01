"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BRAND } from "@/lib/config";
import { trackAddToCart } from "@/lib/metaPixel";

export interface CartItem {
  key: string;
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
  isSearchOpen: boolean;
  isAccountOpen: boolean;
  announcementDismissed: boolean;
  toasts: ToastMessage[];
  openCart: () => void;
  closeCart: () => void;
  goToCheckout: (buyNowItems?: CartItem[]) => void;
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

const STORAGE_CART_KEY = "sleptwell_cart_v1";
const STORAGE_COUPON_KEY = "sleptwell_coupon_v1";
const STORAGE_ANNOUNCEMENT_KEY = "sleptwell_announcement_dismissed_v1";
export const STORAGE_BUYNOW_KEY = "sleptwell_buynow_v1";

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
    // Ignore storage errors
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
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const rawCart = safeGetStorage(STORAGE_CART_KEY);
      if (rawCart) {
        try {
          const parsed = JSON.parse(rawCart);
          if (Array.isArray(parsed)) setCart(parsed);
        } catch {
          // Ignore corrupt JSON
        }
      }
      const savedCoupon = safeGetStorage(STORAGE_COUPON_KEY);
      if (savedCoupon && savedCoupon.toUpperCase() === BRAND.couponCode) {
        setCouponCode(BRAND.couponCode);
      }
      if (safeGetStorage(STORAGE_ANNOUNCEMENT_KEY) === "true") {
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
    }, 3200);
  }, []);

  const copyCouponCode = useCallback(() => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText(BRAND.couponCode).catch(() => {});
      }
    } catch {
      // Ignore
    }
    showToast(`Copied ${BRAND.couponCode} — paste it at checkout.`, "success");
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
      if (openDrawer) setIsCartOpen(true);
      trackAddToCart(item, quantity);
      showToast("Added to your bag.", "success");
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
    safeRemoveStorage(STORAGE_BUYNOW_KEY);
  }, []);

  const applyCoupon = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: "Type SLEEP10 above to apply your 10% off." };
      }
      if (couponCode === normalized) {
        return { ok: false, message: `${BRAND.couponCode} is already on your bag.` };
      }
      if (normalized === BRAND.couponCode) {
        setCouponCode(BRAND.couponCode);
        safeSetStorage(STORAGE_COUPON_KEY, BRAND.couponCode);
        showToast("SLEEP10 applied: 10% off", "success");
        return { ok: true, message: "SLEEP10 applied: 10% off" };
      }
      return { ok: false, message: "Oops, that code doesn't look right. Mind checking it?" };
    },
    [couponCode, showToast]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode(null);
    safeRemoveStorage(STORAGE_COUPON_KEY);
    showToast("Code removed.");
  }, [showToast]);

  const dismissAnnouncement = useCallback(() => {
    setAnnouncementDismissed(true);
    safeSetStorage(STORAGE_ANNOUNCEMENT_KEY, "true");
  }, []);

  const totalItems = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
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

  const goToCheckout = useCallback(
    (buyNowItems?: CartItem[]) => {
      setIsCartOpen(false);
      if (buyNowItems && buyNowItems.length > 0) {
        for (const item of buyNowItems) {
          trackAddToCart(item, item.quantity);
        }
        safeSetStorage(STORAGE_BUYNOW_KEY, JSON.stringify(buyNowItems));
        router.push("/checkout?mode=buynow");
      } else {
        safeRemoveStorage(STORAGE_BUYNOW_KEY);
        router.push("/checkout");
      }
    },
    [router]
  );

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
        isSearchOpen,
        isAccountOpen,
        announcementDismissed,
        toasts,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        goToCheckout,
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
