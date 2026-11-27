import { BRAND, PRODUCT } from "@/lib/config";

export const SERVER_CATALOG = {
  [PRODUCT.id]: {
    id: PRODUCT.id,
    name: PRODUCT.name,
    variants: {
      [PRODUCT.variantLabel]: PRODUCT.price,
      default: PRODUCT.price,
    } as Record<string, number>,
  },
} as const;

export interface ServerOrderItem {
  id: string;
  name: string;
  variant: string;
  quantity: number;
  unit_price_paise: number;
  line_total_paise: number;
}

/**
 * Authoritative server-side order calculation in integer paise.
 * Never trusts prices, discounts, or totals sent from the browser.
 */
export function calculateOrderInPaise({
  items,
  couponCode,
  paymentMethod,
  codEnabled,
  codFeeInr,
}: {
  items: { id: string; variant?: string; quantity: number }[];
  couponCode?: string | null;
  paymentMethod: "online" | "cod";
  codEnabled: boolean;
  codFeeInr: number;
}) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Your bag is empty.");
  }

  const normalizedItems: ServerOrderItem[] = [];
  let subtotalPaise = 0;

  for (const raw of items) {
    const product = SERVER_CATALOG[raw.id as keyof typeof SERVER_CATALOG];
    if (!product) {
      throw new Error(`Unknown product ID: ${String(raw.id)}`);
    }
    const qty = Number(raw.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      throw new Error("Quantity must be between 1 and 10.");
    }
    const variantLabel =
      raw.variant && product.variants[raw.variant] ? raw.variant : PRODUCT.variantLabel;
    const unitPriceInr = product.variants[variantLabel] ?? product.variants.default;
    const unitPricePaise = Math.round(unitPriceInr * 100);
    const lineTotalPaise = unitPricePaise * qty;

    subtotalPaise += lineTotalPaise;
    normalizedItems.push({
      id: product.id,
      name: product.name,
      variant: variantLabel,
      quantity: qty,
      unit_price_paise: unitPricePaise,
      line_total_paise: lineTotalPaise,
    });
  }

  const cleanCoupon = String(couponCode || "").trim().toUpperCase();
  const validCoupon = cleanCoupon === BRAND.couponCode ? BRAND.couponCode : null;
  const discountPaise = validCoupon
    ? Math.round(subtotalPaise * BRAND.couponDiscountRate)
    : 0;

  const freeShippingPaise = Math.round(BRAND.freeShippingThreshold * 100);
  const shippingPaise =
    subtotalPaise >= freeShippingPaise ? 0 : Math.round(BRAND.shippingFee * 100);

  const codFeePaise =
    paymentMethod === "cod" && codEnabled ? Math.round(codFeeInr * 100) : 0;

  const totalPaise = Math.max(0, subtotalPaise - discountPaise) + shippingPaise + codFeePaise;

  return {
    items: normalizedItems,
    subtotalPaise,
    couponCode: validCoupon,
    discountPaise,
    shippingPaise,
    codFeePaise,
    totalPaise,
  };
}

