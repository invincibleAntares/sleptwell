/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Local Webhook Signature & Idempotency Test Script
 * Usage:
 *   1. Ensure RAZORPAY_WEBHOOK_SECRET is set in .env.local (or env)
 *   2. Run Next.js dev server: npm run dev
 *   3. Run: node scripts/test-webhook.js <razorpay_order_id> <amount_paise>
 */

const crypto = require("crypto");

const WEBHOOK_URL = process.env.WEBHOOK_URL || "http://localhost:3000/api/payment/webhook";
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "choose_a_long_random_string";
const RAZORPAY_ORDER_ID = process.argv[2] || "order_test_12345";
const AMOUNT_PAISE = Number(process.argv[3] || 134910);

const payload = JSON.stringify({
  event: "payment.captured",
  payload: {
    payment: {
      entity: {
        id: `pay_test_${Date.now()}`,
        order_id: RAZORPAY_ORDER_ID,
        amount: AMOUNT_PAISE,
        currency: "INR",
        status: "captured",
      },
    },
  },
});

const signature = crypto
  .createHmac("sha256", WEBHOOK_SECRET)
  .update(payload)
  .digest("hex");

const eventId = `evt_test_${Date.now()}`;

async function sendOnce(label) {
  const res = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": signature,
      "x-razorpay-event-id": eventId,
    },
    body: payload,
  });
  const data = await res.json();
  console.log(label, "->", res.status, data);
}

(async () => {
  await sendOnce("1st delivery");
  await sendOnce("2nd delivery (idempotency check)");
})();

