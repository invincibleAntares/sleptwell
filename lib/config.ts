/**
 * SleepWell Centralized Configuration
 * Update prices, coupon rules, stock count, and image paths in this single file.
 */

export const BRAND = {
  name: "SleepWell",
  tagline: "Sleep the Japanese way.",
  subTagline: "Hand-finished neck-support pillows for deeper, calmer sleep.",
  currency: "₹",
  freeShippingThreshold: 999,
  shippingFee: 79,
  couponCode: "SLEEP10",
  couponDiscountRate: 0.1, // 10% off subtotal
  rating: 4.8,
  reviewCount: 550,
  happySleepersText: "1.5k+ happy sleepers",
  stockRemaining: 23,
  stockTotal: 80,
} as const;

export const ANNOUNCEMENTS = [
  "Extra 10% OFF with code SLEEP10 | Free shipping over ₹999",
  "30-Night Sleep Trial — Rest easy or return hassle-free",
  "Hand-finished Japanese contour design | Free pan-India shipping over ₹999",
] as const;

export const IMAGES = {
  heroLifestyle: "/images/hero-lifestyle.svg",
  brandStory: "/images/brand-story.svg",
  gallery: [
    {
      id: "hero",
      src: "/images/pillow-hero.svg",
      alt: "SleepWell Japanese Neck-Support Pillow in Oat Beige",
      label: "Hero View",
      type: "image" as const,
    },
    {
      id: "side",
      src: "/images/pillow-side.svg",
      alt: "Side sleeper ergonomic contour angle",
      label: "Side Sleeper Angle",
      type: "image" as const,
    },
    {
      id: "back",
      src: "/images/pillow-back.svg",
      alt: "Back sleeper neutral cervical support angle",
      label: "Back Sleeper Angle",
      type: "image" as const,
    },
    {
      id: "texture",
      src: "/images/pillow-texture.svg",
      alt: "Close-up of breathable organic cotton weave",
      label: "Fabric & Texture",
      type: "image" as const,
    },
    {
      id: "layers",
      src: "/images/pillow-layers.svg",
      alt: "Removable outer cover and inner adjustable fill chambers",
      label: "Cover & Inner Layers",
      type: "image" as const,
    },
    {
      id: "bedroom",
      src: "/images/pillow-bedroom.svg",
      alt: "SleepWell pillow in a calm Japanese minimalist bedroom",
      label: "Lifestyle Bedroom",
      type: "image" as const,
    },
    {
      id: "video",
      src: "/images/pillow-video.svg",
      alt: "Product walkthrough video preview",
      label: "Design Walkthrough",
      type: "video" as const,
    },
  ],
  colorVariants: {
    "oat-beige": "/images/pillow-hero.svg",
    "warm-sand": "/images/pillow-sand.svg",
    "cocoa-brown": "/images/pillow-cocoa.svg",
  } as Record<string, string>,
  features: {
    contour: "/images/pillow-side.svg",
    breathable: "/images/pillow-texture.svg",
    adjustable: "/images/pillow-layers.svg",
    washable: "/images/pillow-bedroom.svg",
  },
  sleepPositions: {
    back: "/images/pillow-back.svg",
    side: "/images/pillow-side.svg",
    stomach: "/images/pillow-hero.svg",
  },
  customerPhotos: [
    { id: "cp-1", src: "/images/pillow-bedroom.svg", alt: "Customer bedroom setup in Oat Beige" },
    { id: "cp-2", src: "/images/pillow-hero.svg", alt: "Unboxed SleepWell pillow on linen sheets" },
    { id: "cp-3", src: "/images/pillow-sand.svg", alt: "Warm Sand cover in morning light" },
    { id: "cp-4", src: "/images/pillow-layers.svg", alt: "Adjusting the inner fill loft" },
    { id: "cp-5", src: "/images/pillow-cocoa.svg", alt: "Cocoa Brown cover on wooden bed frame" },
    { id: "cp-6", src: "/images/pillow-texture.svg", alt: "Close-up of cotton cover stitching" },
    { id: "cp-7", src: "/images/pillow-side.svg", alt: "Side-sleeping posture check" },
    { id: "cp-8", src: "/images/brand-story.svg", alt: "Minimalist evening sleep setup" },
  ],
  instagramGrid: [
    { id: "ig-1", src: "/images/pillow-bedroom.svg", alt: "Calm morning light on SleepWell Oat Beige" },
    { id: "ig-2", src: "/images/brand-story.svg", alt: "Japanese-inspired bedroom ritual" },
    { id: "ig-3", src: "/images/pillow-sand.svg", alt: "Warm Sand cotton pillow" },
    { id: "ig-4", src: "/images/pillow-texture.svg", alt: "Breathable natural cotton texture" },
    { id: "ig-5", src: "/images/pillow-cocoa.svg", alt: "Cocoa Brown edition" },
    { id: "ig-6", src: "/images/pillow-layers.svg", alt: "Hand-finished inner chambers" },
  ],
  upsells: {
    silkPillowcase: "/images/upsell-silk.svg",
    eyeMask: "/images/upsell-mask.svg",
    protector: "/images/upsell-protector.svg",
    travelPillow: "/images/upsell-travel.svg",
  },
} as const;

export interface HeightOption {
  id: "low" | "medium" | "high";
  label: string;
  cm: string;
  note: string;
}

export interface FillOption {
  id: "buckwheat" | "memory-foam" | "adjustable-mix";
  label: string;
  description: string;
  price: number;
  compareAtPrice: number;
}

export interface ColorOption {
  id: "oat-beige" | "warm-sand" | "cocoa-brown";
  label: string;
  swatchHex: string;
}

export const HEIGHT_OPTIONS: HeightOption[] = [
  { id: "low", label: "Low (8 cm)", cm: "8 cm", note: "Ideal for stomach & petite back sleepers" },
  { id: "medium", label: "Medium (10 cm)", cm: "10 cm", note: "Most popular for back & combination sleepers" },
  { id: "high", label: "High (12 cm)", cm: "12 cm", note: "Best for side sleepers & broader shoulders" },
];

export const FILL_OPTIONS: FillOption[] = [
  {
    id: "buckwheat",
    label: "Buckwheat Hull",
    description: "Traditional Japanese airflow & firm, moldable support",
    price: 1499,
    compareAtPrice: 2299,
  },
  {
    id: "memory-foam",
    label: "Memory Foam Contour",
    description: "Quiet, slow-rebound ergonomic cradling",
    price: 1699,
    compareAtPrice: 2499,
  },
  {
    id: "adjustable-mix",
    label: "Adjustable Mix",
    description: "Dual-chamber buckwheat + plush micro-cluster layer",
    price: 1799,
    compareAtPrice: 2599,
  },
];

export const COLOR_OPTIONS: ColorOption[] = [
  { id: "oat-beige", label: "Oat Beige", swatchHex: "#E8DFD1" },
  { id: "warm-sand", label: "Warm Sand", swatchHex: "#D8C3A5" },
  { id: "cocoa-brown", label: "Cocoa Brown", swatchHex: "#7A5A3E" },
];

export interface UpsellProduct {
  id: string;
  name: string;
  rating: number;
  price: number;
  image: string;
  variant: string;
}

export const UPSELL_PRODUCTS: UpsellProduct[] = [
  {
    id: "silk-pillowcase",
    name: "Mulberry Silk Pillowcase",
    rating: 4.9,
    price: 899,
    image: IMAGES.upsells.silkPillowcase,
    variant: "Oat Beige / Standard",
  },
  {
    id: "sleep-eye-mask",
    name: "Weighted Cotton Eye Mask",
    rating: 4.8,
    price: 499,
    image: IMAGES.upsells.eyeMask,
    variant: "Warm Sand / One Size",
  },
  {
    id: "pillow-protector",
    name: "Organic Cotton Protector",
    rating: 4.7,
    price: 399,
    image: IMAGES.upsells.protector,
    variant: "Natural Cream / Zippered",
  },
  {
    id: "travel-neck-pillow",
    name: "Compact Travel Neck Pillow",
    rating: 4.8,
    price: 799,
    image: IMAGES.upsells.travelPillow,
    variant: "Cocoa Brown / Roll-up",
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Which height should I choose?",
    answer:
      "Choose Low (8 cm) if you sleep on your stomach or have a petite frame. Medium (10 cm) suits most back sleepers and combination sleepers. High (12 cm) is ideal for dedicated side sleepers or broader shoulders. Every pillow also lets you fine-tune the loft at home.",
  },
  {
    question: "How do I wash it?",
    answer:
      "Unzip the outer 100% combed cotton cover and machine-wash it cold on a gentle cycle with mild detergent, then line dry. Never wash the buckwheat hull core—simply air it in indirect sunlight for 1–2 hours every few months.",
  },
  {
    question: "Is it good for side sleepers?",
    answer:
      "Yes. Side sleepers typically do best with the High (12 cm) or Medium (10 cm) profile, which fills the space between your ear and outer shoulder to support natural neck alignment.",
  },
  {
    question: "Will it make noise (for buckwheat)?",
    answer:
      "Triple-cleaned organic buckwheat hulls produce a very soft, subtle rustle only when you actively shift positions—many sleepers find it grounding. If you prefer complete silence, choose Memory Foam Contour or Adjustable Mix.",
  },
  {
    question: "How long does it last?",
    answer:
      "Unlike synthetic fiberfill pillows that flatten within months, SleepWell pillows are designed to hold their supportive loft for 3–5 years with routine cover washing and occasional airing.",
  },
  {
    question: "What is the return policy?",
    answer:
      "Every SleepWell pillow includes a 30-night sleep trial. If you don't love the comfort and support within 30 nights, reach out for an easy 7-day pickup return and full refund.",
  },
  {
    question: "What is the delivery time?",
    answer:
      "Orders dispatch within 24 hours and typically arrive in 3–5 business days across India. Shipping is free on orders over ₹999 (otherwise ₹79).",
  },
  {
    question: "Do you offer Cash on Delivery (COD)?",
    answer:
      "Yes, we offer Cash on Delivery across most serviceable pincodes in India, alongside UPI, Visa, and Mastercard.",
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

