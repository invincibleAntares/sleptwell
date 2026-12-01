/**
 * SleptWell Centralized Configuration
 * Update prices, coupon rules, business/legal details, and image paths here.
 */

export const BRAND = {
  name: "SleptWell",
  tagline: "Sleep the Japanese way.",
  subTagline: "Hand-finished neck-support pillows for deeper, calmer sleep.",
  currency: "₹",
  freeShippingThreshold: 999,
  shippingFee: 79,
  codEnabled: true,
  codFee: Number(process.env.NEXT_PUBLIC_COD_FEE ?? 0) || 0,
  // Set to true once Razorpay live keys are attached to show Online Payment on checkout
  onlinePaymentEnabled: false,
  couponCode: "SLEEP10",
  couponDiscountRate: 0.1, // 10% off subtotal
  // Update totalCustomers with your real customer count. Hidden automatically if < 50.
  totalCustomers: 1540,
  minCustomersToShow: 50,
  // Display summary for reviews (4.9★ across 168 verified reviews)
  rating: 4.9,
  reviewCount: 168,
  // Set to true to display sample reviews; set to false once real DB reviews are collected.
  SHOW_PLACEHOLDER_REVIEWS: true,
  stockRemaining: 23,
  stockTotal: 80,
} as const;

export const BUSINESS_INFO = {
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "",
  ownerEmail: process.env.NEXT_PUBLIC_OWNER_EMAIL || "",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999",
  whatsappDisplay: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY || "+91 99999 99999",
  businessHours: "Mon – Sat, 10:00 AM – 6:30 PM IST",
  countryOfOrigin: "India",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://sleptwell.store",
} as const;

export const ANNOUNCEMENTS = [
  "Extra 10% off with code SLEEP10 · Free shipping over ₹999",
  "30-night sleep trial — try it at home, return easily if it's not for you",
  "One universal contour size · Dispatches within 24 hours",
] as const;

export const PRODUCT = {
  id: "sleptwell-oem-pillow",
  name: "SleptWell Japanese Neck-Support Pillow",
  variantLabel: "Standard OEM Size · Dual-Height Contour",
  price: 1499,
  compareAtPrice: 2299,
  dimensions: "60 cm × 38 cm × 11/9 cm (Dual-Height OEM)",
  weight: "1.4 kg",
} as const;

export const IMAGES = {
  heroLifestyle: "/2.png",
  brandStory: "/8.png",
  mainProduct: "/1.png",
  gallery: [
    {
      id: "contour",
      src: "/1.png",
      alt: "Side view of the SleptWell pillow on warm linen bedding showing the dual-height wave contour",
      label: "Ergonomic Contour",
    },
    {
      id: "hero",
      src: "/4.png",
      alt: "Studio shot of the SleptWell Japanese Neck-Support Pillow on warm sand background",
      label: "Studio View",
    },
    {
      id: "top",
      src: "/6.png",
      alt: "Top-down view of the SleptWell pillow showing its full contour shape",
      label: "Top View",
    },
    {
      id: "texture",
      src: "/5.png",
      alt: "Close-up macro of the quilted breathable cotton outer cover weave and piping detail",
      label: "Cover Detail",
    },
    {
      id: "bedroom",
      src: "/2.png",
      alt: "SleptWell pillow resting on linen sheets in a calm sunlit Japanese-style bedroom",
      label: "Bedroom View",
    },
  ],
  features: {
    contour: "/4.png",
    breathable: "/5.png",
    dualSide: "/6.png",
    washable: "/9.png",
  },
  sleepPositions: {
    back: "/3.png",
    side: "/7.png",
    stomach: "/6.png",
  },
  instagramGrid: [
    { id: "ig-1", src: "/1.png", alt: "SleptWell contour pillow on warm linen bedding" },
    { id: "ig-2", src: "/2.png", alt: "Morning light across a calm SleptWell bedroom" },
    { id: "ig-3", src: "/9.png", alt: "Flat-lay lifestyle with SleptWell pillow, ceramics and linen" },
    { id: "ig-4", src: "/5.png", alt: "Macro close-up of breathable quilted cotton cover" },
    { id: "ig-5", src: "/4.png", alt: "Studio-shot SleptWell pillow on neutral background" },
    { id: "ig-6", src: "/8.png", alt: "Two SleptWell pillows stacked in cozy evening bedroom" },
  ],
} as const;

export type FaqCategory =
  | "Product"
  | "Sizing and Height"
  | "Orders and Shipping"
  | "Returns"
  | "Payments"
  | "Care";

export interface FaqItem {
  category: FaqCategory;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Product",
    question: "Why is this pillow lower than regular fluffy pillows?",
    answer:
      "Most standard pillows sit 12 to 15 cm high, which pushes your chin toward your chest or tilts your neck upward all night. Japanese-style pillows sit closer to the mattress so your neck stays in a relaxed, neutral line.",
  },
  {
    category: "Product",
    question: "Will it feel firmer than a regular cotton or fiber pillow?",
    answer:
      "Yes, noticeably. Regular fiber pillows feel cloud-soft for 20 minutes and then collapse flat. SleptWell holds a steady, supportive curve through the night. Most people need 5 to 10 nights to adjust.",
  },
  {
    category: "Product",
    question: "Who is this pillow NOT for?",
    answer:
      "If you love sinking deep into an ultra-soft, high-loft down pillow, or if you sleep exclusively flat on your stomach without turning, this contour won't feel right for you.",
  },
  {
    category: "Sizing and Height",
    question: "How does the dual-height contour work?",
    answer:
      "One edge of the pillow is 11 cm high and the opposite edge is 9 cm high. Side sleepers usually prefer the 11 cm edge to bridge the shoulder gap, while back sleepers prefer the 9 cm edge.",
  },
  {
    category: "Sizing and Height",
    question: "Is there only one size?",
    answer:
      "Yes. It comes in one universal OEM size (60 cm × 38 cm × 11/9 cm) that fits standard Indian pillowcases and covers most adult shoulder widths.",
  },
  {
    category: "Orders and Shipping",
    question: "How long does delivery take?",
    answer:
      "Orders ship within 24 hours on business days and typically reach you in 1 to 3 business days across India. Shipping is free over ₹999 (otherwise ₹79).",
  },
  {
    category: "Orders and Shipping",
    question: "How can I track my order?",
    answer:
      "You'll get a tracking link by email as soon as your parcel leaves our warehouse, or you can check your status anytime on our Track Order page.",
  },
  {
    category: "Returns",
    question: "How does the 30-night sleep trial work?",
    answer:
      "Give your neck at least a week or two to adjust. If you're still not sleeping comfortably within 30 nights of delivery, reach out via our Contact page with your Order ID and we'll arrange a pickup and full refund.",
  },
  {
    category: "Returns",
    question: "Can I cancel my order?",
    answer:
      "Yes, as long as it hasn't been dispatched yet. Write to us with your order ID and we'll cancel it and refund you right away.",
  },
  {
    category: "Payments",
    question: "What payment methods do you accept?",
    answer:
      "We currently accept Cash on Delivery (COD) across serviceable Indian pincodes—pay conveniently at your doorstep when your pillow arrives.",
  },
  {
    category: "Payments",
    question: "How do I use the SLEEP10 code?",
    answer:
      "Enter SLEEP10 in your bag drawer or at checkout for 10% off your subtotal. It works once per order and is case-insensitive.",
  },
  {
    category: "Care",
    question: "How do I wash the pillow?",
    answer:
      "Unzip the combed-cotton outer cover and machine-wash it cold on a gentle cycle, then line dry. Never submerge or machine-wash the inner contour core—spot-clean with a damp cloth if needed.",
  },
];

export function formatINR(amount: number | null | undefined): string {
  const safe = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return `₹${safe.toLocaleString("en-IN")}`;
}
