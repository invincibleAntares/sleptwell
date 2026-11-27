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
  codFee: 49,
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
  // REPLACE WITH YOUR REAL REGISTERED BUSINESS DETAILS BEFORE LAUNCH
  legalName: "REPLACE: SleptWell Sleep Goods Pvt. Ltd.",
  gstin: "REPLACE: 27AABCS1234F1Z5",
  registeredAddress: "REPLACE: 402, Lotus Courtyard, Indiranagar 100ft Road, Bengaluru, Karnataka 560038, India",
  supportEmail: "care@sleptwell.in",
  ownerEmail: "orders@sleptwell.in",
  whatsappNumber: "919999999999",
  whatsappDisplay: "+91 99999 99999",
  businessHours: "Mon – Sat, 10:00 AM – 6:30 PM IST",
  grievanceOfficerName: "REPLACE: Aarav Mehta",
  grievanceOfficerEmail: "grievance@sleptwell.in",
  jurisdictionCity: "REPLACE: Bengaluru, Karnataka",
  countryOfOrigin: "India",
  siteUrl: "https://sleptwell.in",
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
  heroLifestyle: "/images/hero-lifestyle.svg",
  brandStory: "/images/brand-story.svg",
  mainProduct: "/images/pillow-side.svg",
  gallery: [
    {
      id: "contour",
      src: "/images/pillow-side.svg",
      alt: "Side view of the SleptWell pillow showing the 11 cm and 9 cm dual-height wave contour",
      label: "Ergonomic Contour",
    },
    {
      id: "hero",
      src: "/images/pillow-hero.svg",
      alt: "Front view of the SleptWell Japanese Neck-Support Pillow in warm oat cotton",
      label: "Front View",
    },
    {
      id: "back",
      src: "/images/pillow-back.svg",
      alt: "Low-profile curve of the SleptWell pillow designed for back sleepers",
      label: "Back Sleeper Angle",
    },
    {
      id: "texture",
      src: "/images/pillow-texture.svg",
      alt: "Close-up of the 300-thread-count combed cotton outer cover weave",
      label: "Breathable Cover",
    },
    {
      id: "bedroom",
      src: "/images/pillow-bedroom.svg",
      alt: "SleptWell pillow resting on linen sheets in a calm sunlit bedroom",
      label: "Bedroom View",
    },
  ],
  features: {
    contour: "/images/pillow-side.svg",
    breathable: "/images/pillow-texture.svg",
    dualSide: "/images/pillow-back.svg",
    washable: "/images/pillow-bedroom.svg",
  },
  sleepPositions: {
    back: "/images/pillow-back.svg",
    side: "/images/pillow-side.svg",
    stomach: "/images/pillow-hero.svg",
  },
  instagramGrid: [
    { id: "ig-1", src: "/images/pillow-side.svg", alt: "Dual-height wave silhouette of the SleptWell pillow" },
    { id: "ig-2", src: "/images/pillow-bedroom.svg", alt: "Morning light across a calm SleptWell bedroom setup" },
    { id: "ig-3", src: "/images/brand-story.svg", alt: "Minimal Japanese-inspired evening rest setup" },
    { id: "ig-4", src: "/images/pillow-texture.svg", alt: "Close-up of breathable combed cotton fabric" },
    { id: "ig-5", src: "/images/pillow-hero.svg", alt: "SleptWell pillow front profile on neutral bedding" },
    { id: "ig-6", src: "/images/pillow-back.svg", alt: "Low-profile neck support curve for back sleepers" },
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
      "Orders ship within 24 hours on business days and typically reach you in 3 to 5 days across India. Shipping is free over ₹999 (otherwise ₹79).",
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
      "Give your neck at least a week or two to adjust. If you're still not sleeping comfortably within 30 nights of delivery, email care@sleptwell.in and we'll arrange a pickup and full refund.",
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
      "We accept UPI, Visa, Mastercard, RuPay, netbanking, and wallets via Razorpay, plus Cash on Delivery (₹49 COD handling fee) across serviceable pincodes.",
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

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
