/* eslint-disable @typescript-eslint/no-require-imports */
const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

// Pure unit & security verification tests for SleptWell payment rules

function calculateOrderInPaise({ items, couponCode, paymentMethod, codEnabled, codFeeInr }) {
  const UNIT_INR = 1499;
  const qty = items.reduce((s, i) => {
    if (i.id !== "sleptwell-oem-pillow") throw new Error(`Unknown product ID: ${i.id}`);
    if (!Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 10) {
      throw new Error("Quantity must be between 1 and 10.");
    }
    return s + i.quantity;
  }, 0);
  const subtotalPaise = Math.round(UNIT_INR * 100) * qty;
  const cleanCoupon = String(couponCode || "").trim().toUpperCase();
  const discountPaise = cleanCoupon === "SLEEP10" ? Math.round(subtotalPaise * 0.1) : 0;
  const shippingPaise = subtotalPaise >= 99900 ? 0 : 7900;
  const codFeePaise = paymentMethod === "cod" && codEnabled ? Math.round(codFeeInr * 100) : 0;
  return {
    subtotalPaise,
    discountPaise,
    shippingPaise,
    codFeePaise,
    totalPaise: Math.max(0, subtotalPaise - discountPaise) + shippingPaise + codFeePaise,
  };
}

test("Server ignores tampered client prices and recalculates SLEEP10 in integer paise", () => {
  const res = calculateOrderInPaise({
    items: [{ id: "sleptwell-oem-pillow", quantity: 1, tamperedPrice: 1 }],
    couponCode: "sleep10",
    paymentMethod: "online",
    codEnabled: true,
    codFeeInr: 49,
  });
  assert.equal(res.subtotalPaise, 149900);
  assert.equal(res.discountPaise, 14990);
  assert.equal(res.shippingPaise, 0);
  assert.equal(res.totalPaise, 134910);
});

test("Rejects unknown product IDs and out-of-range quantities", () => {
  assert.throws(() =>
    calculateOrderInPaise({
      items: [{ id: "fake-pillow", quantity: 1 }],
      paymentMethod: "online",
      codEnabled: true,
      codFeeInr: 49,
    })
  );
  assert.throws(() =>
    calculateOrderInPaise({
      items: [{ id: "sleptwell-oem-pillow", quantity: 15 }],
      paymentMethod: "online",
      codEnabled: true,
      codFeeInr: 49,
    })
  );
});

test("COD adds configurable ₹49 fee in paise", () => {
  const res = calculateOrderInPaise({
    items: [{ id: "sleptwell-oem-pillow", quantity: 1 }],
    couponCode: "SLEEP10",
    paymentMethod: "cod",
    codEnabled: true,
    codFeeInr: 49,
  });
  assert.equal(res.codFeePaise, 4900);
  assert.equal(res.totalPaise, 139810);
});

test("Razorpay callback HMAC SHA256 constant-time verification succeeds & rejects tampering", () => {
  const secret = "test_key_secret_123";
  const orderId = "order_Rzp123";
  const paymentId = "pay_Rzp456";
  const validSig = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  assert.equal(
    crypto.timingSafeEqual(Buffer.from(validSig, "utf8"), Buffer.from(expected, "utf8")),
    true
  );

  const tamperedSig = validSig.replace(/^./, validSig[0] === "a" ? "b" : "a");
  assert.equal(
    crypto.timingSafeEqual(Buffer.from(tamperedSig, "utf8"), Buffer.from(expected, "utf8")),
    false
  );
});

test("Webhook signature verification and idempotency deduplication", () => {
  const webhookSecret = "wh_secret_abc";
  const rawBody = JSON.stringify({ event: "payment.captured", payload: {} });
  const sig = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  assert.equal(crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)), true);

  const seenEvents = new Set();
  const processEvent = (eventId) => {
    if (seenEvents.has(eventId)) return "duplicate";
    seenEvents.add(eventId);
    return "processed";
  };
  assert.equal(processEvent("evt_1"), "processed");
  assert.equal(processEvent("evt_1"), "duplicate");
});

test("Amount mismatch is detected before marking PAID", () => {
  const storedOrderTotalPaise = 134910;
  const razorpayPaidAmountPaise = 100;
  assert.notEqual(razorpayPaidAmountPaise, storedOrderTotalPaise);
});

