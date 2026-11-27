# SleptWell — Japanese-Style Neck-Support Pillow Storefront

A calm, minimal, single-product e-commerce storefront built with **Next.js (App Router)**, **Tailwind CSS v4**, **TypeScript**, **Neon Postgres**, and **Razorpay Standard Checkout**.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. **Add your Neon Postgres connection string**:
   - Create a free project at [console.neon.tech](https://console.neon.tech).
   - Copy your Postgres connection string and paste it into `DATABASE_URL` in `.env.local`.
   - Tables (`orders`, `webhook_events`, `payments_log`, `reviews`, `helpful_votes`) are created automatically on first query. *(When `DATABASE_URL` is unset locally, the app falls back to `data/sleptwell-db.json`.)*
4. Run the Next.js server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) for the Landing Page and [http://localhost:3000/product](http://localhost:3000/product) for the Product Page.

## Razorpay Setup (Test Mode -> Live Mode)

1. **Get Test Keys**:
   - Sign in to [dashboard.razorpay.com](https://dashboard.razorpay.com/app/keys).
   - Switch to **Test Mode** -> **Account & Settings > API Keys > Generate Test Key**.
   - Paste `RAZORPAY_KEY_ID` (`rzp_test_...`) and `RAZORPAY_KEY_SECRET` into `.env.local`.
   - Set **Payment Capture** to **Automatic** under **Settings > Configuration > Payment Capture**.
2. **Test Payment Details**:
   - **Test Card**: `4111 1111 1111 1111` with any future expiry and any 3-digit CVV.
   - **Test UPI**: `success@razorpay` (succeeds) and `failure@razorpay` (fails).
   - Official Razorpay docs: [razorpay.com/docs/payments/payments/test-card-details](https://razorpay.com/docs/payments/payments/test-card-details/).
3. **Local Webhook Testing (with ngrok or cloudflared)**:
   - Expose your local Next.js app:
     ```bash
     ngrok http 3000
     ```
   - In Razorpay Dashboard > **Settings > Webhooks**, add `https://<your-ngrok-url>/api/payment/webhook` with events: `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`, `refund.created`, `refund.processed`, `refund.failed`.
   - Copy the webhook secret into `RAZORPAY_WEBHOOK_SECRET` in `.env.local`.
   - Or run our local webhook test script (sends a signed event twice to verify idempotency):
     ```bash
     node scripts/test-webhook.js
     ```
4. **Going Live**:
   - Complete Razorpay KYC (requires your Contact, Shipping, Refund, Privacy, and Terms pages — all included).
   - Replace `rzp_test_*` with `rzp_live_*` keys in your production environment over HTTPS, and create a separate Live webhook with a new secret.
   - Update `BUSINESS_INFO` in `lib/config.ts` with your real GSTIN, registered address, and grievance officer details.

## Automated Tests

```bash
node --test tests/payment.test.js
```

## Troubleshooting

- **Signature mismatch**: Ensure `RAZORPAY_WEBHOOK_SECRET` matches the webhook secret (not the API key secret) and that `/api/payment/webhook` receives the unmodified raw body (`req.text()`).
- **Webhook not firing**: Confirm your ngrok tunnel URL hasn't changed and the required events are checked in Razorpay Dashboard.
- **Amount mismatch**: All prices and Razorpay orders use integer **paise** (`rupees * 100`). Never send floating-point rupee amounts.
