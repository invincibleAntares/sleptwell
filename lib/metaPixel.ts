export const META_PIXEL_ID = (process.env.NEXT_PUBLIC_META_PIXEL_ID || "").trim();

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

export interface MetaPixelContentItem {
  id: string;
  quantity: number;
  item_price?: number;
}

export function isMetaPixelEnabled(): boolean {
  return META_PIXEL_ID.length > 0 && /^\d+$/.test(META_PIXEL_ID);
}

export function trackPixelEvent(
  eventName:
    | "PageView"
    | "ViewContent"
    | "AddToCart"
    | "InitiateCheckout"
    | "AddPaymentInfo"
    | "Purchase",
  params?: Record<string, unknown>,
  eventId?: string
): void {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  if (eventId) {
    window.fbq("track", eventName, params ?? {}, { eventID: eventId });
  } else if (params) {
    window.fbq("track", eventName, params);
  } else {
    window.fbq("track", eventName);
  }
}

export function trackViewContent(item: {
  id: string;
  name: string;
  price: number;
}): void {
  trackPixelEvent("ViewContent", {
    content_ids: [item.id],
    content_name: item.name,
    content_type: "product",
    contents: [{ id: item.id, quantity: 1, item_price: item.price }],
    value: item.price,
    currency: "INR",
  });
}

export function trackAddToCart(
  item: { id: string; name: string; price: number },
  quantity: number
): void {
  trackPixelEvent("AddToCart", {
    content_ids: [item.id],
    content_name: item.name,
    content_type: "product",
    contents: [{ id: item.id, quantity, item_price: item.price }],
    value: item.price * quantity,
    currency: "INR",
  });
}

export function trackInitiateCheckout(
  items: { id: string; quantity: number; price: number }[],
  value: number
): void {
  const numItems = items.reduce((sum, i) => sum + i.quantity, 0);
  trackPixelEvent("InitiateCheckout", {
    content_ids: items.map((i) => i.id),
    content_type: "product",
    contents: items.map((i) => ({
      id: i.id,
      quantity: i.quantity,
      item_price: i.price,
    })),
    num_items: numItems,
    value,
    currency: "INR",
  });
}

export function trackAddPaymentInfo(
  items: { id: string; quantity: number; price: number }[],
  value: number,
  paymentMethod: string
): void {
  trackPixelEvent("AddPaymentInfo", {
    content_ids: items.map((i) => i.id),
    content_type: "product",
    contents: items.map((i) => ({
      id: i.id,
      quantity: i.quantity,
      item_price: i.price,
    })),
    value,
    currency: "INR",
    payment_type: paymentMethod,
  });
}

export function trackPurchaseOnce(order: {
  orderId: string;
  total: number;
  items: { name: string; variant: string; quantity: number; lineTotal: number }[];
}): boolean {
  if (typeof window === "undefined") return false;
  const dedupeKey = `sw_px_purchase_${order.orderId}`;
  try {
    if (window.sessionStorage.getItem(dedupeKey) === "1") {
      return false;
    }
    window.sessionStorage.setItem(dedupeKey, "1");
  } catch {
    // Proceed even if sessionStorage is restricted
  }

  const numItems = order.items.reduce((sum, i) => sum + i.quantity, 0);
  trackPixelEvent(
    "Purchase",
    {
      content_ids: ["sleptwell-oem-pillow"],
      content_type: "product",
      contents: order.items.map((i) => ({
        id: "sleptwell-oem-pillow",
        quantity: i.quantity,
        item_price: i.quantity > 0 ? Math.round(i.lineTotal / i.quantity) : i.lineTotal,
      })),
      num_items: numItems,
      value: order.total,
      currency: "INR",
      order_id: order.orderId,
    },
    order.orderId
  );
  return true;
}

