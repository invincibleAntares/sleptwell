# SleepWell — Japanese-Style Neck-Support Pillow Storefront

A calm, minimal, luxury 2-page e-commerce storefront built with **Next.js (App Router)**, **Tailwind CSS v4**, and **TypeScript**.

## Pages
- **Landing Page (`/`)**: `app/page.tsx` + `components/landing/LandingSections.tsx`
- **Product Detail Page (`/product`)** *(Primary Focus)*: `app/product/page.tsx` + `components/product/*`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the Landing Page and [http://localhost:3000/product](http://localhost:3000/product) for the Product Page.

## Customization Guide

### 1. Replace Images
All image paths are centralized in `lib/config.ts` under the `IMAGES` object.
Swap the `/images/*.svg` paths with your own `.jpg` / `.webp` photography in `public/images/` or remote URLs.

### 2. Update Prices, Currency, & Coupon Code
Edit `BRAND`, `HEIGHT_OPTIONS`, `FILL_OPTIONS`, `COLOR_OPTIONS`, and `UPSELL_PRODUCTS` in `lib/config.ts`:
- `BRAND.couponCode` (default: `"SLEEP10"`)
- `BRAND.couponDiscountRate` (default: `0.1` for 10% off)
- `BRAND.freeShippingThreshold` (default: `999`)
- `BRAND.shippingFee` (default: `79`)
- `BRAND.stockRemaining` (default: `23`)

### 3. Replace Sample Reviews
Placeholder customer reviews live in `lib/reviews.ts` (`REVIEWS_DATA` and `RATING_BREAKDOWN`).
Replace them with real verified customer reviews before launching.
