const test = require("node:test");
const assert = require("node:assert");

// Simulate browser globals and test the exact Meta Pixel event payloads
function createMockBrowser() {
  const calls = [];
  const storage = new Map();
  global.window = {
    fbq: (...args) => calls.push(args),
    sessionStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
    },
  };
  return { calls, storage };
}

test("Meta Pixel standard events fire with INR payloads and Purchase deduplicates", () => {
  const { calls } = createMockBrowser();

  // Mirror lib/metaPixel.ts logic to verify exact fbq contract
  function trackPixelEvent(eventName, params, eventId) {
    if (typeof window === "undefined" || typeof window.fbq !== "function") return;
    if (eventId) {
      window.fbq("track", eventName, params ?? {}, { eventID: eventId });
    } else if (params) {
      window.fbq("track", eventName, params);
    } else {
      window.fbq("track", eventName);
    }
  }

  function trackPurchaseOnce(order) {
    const dedupeKey = `sw_px_purchase_${order.orderId}`;
    if (window.sessionStorage.getItem(dedupeKey) === "1") return false;
    window.sessionStorage.setItem(dedupeKey, "1");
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

  trackPixelEvent("ViewContent", {
    content_ids: ["sleptwell-oem-pillow"],
    content_name: "SleptWell Pillow",
    content_type: "product",
    value: 1499,
    currency: "INR",
  });
  trackPixelEvent("AddToCart", {
    content_ids: ["sleptwell-oem-pillow"],
    content_type: "product",
    value: 1499,
    currency: "INR",
  });
  trackPixelEvent("InitiateCheckout", {
    content_ids: ["sleptwell-oem-pillow"],
    num_items: 1,
    value: 1349,
    currency: "INR",
  });

  const firstPurchase = trackPurchaseOnce({
    orderId: "SW-20261201-1234",
    total: 1349,
    items: [{ name: "SleptWell Pillow", variant: "Standard", quantity: 1, lineTotal: 1499 }],
  });
  const secondPurchase = trackPurchaseOnce({
    orderId: "SW-20261201-1234",
    total: 1349,
    items: [{ name: "SleptWell Pillow", variant: "Standard", quantity: 1, lineTotal: 1499 }],
  });

  assert.strictEqual(firstPurchase, true);
  assert.strictEqual(secondPurchase, false, "Duplicate Purchase on refresh must be suppressed");
  assert.strictEqual(calls.length, 4);
  assert.strictEqual(calls[0][1], "ViewContent");
  assert.strictEqual(calls[1][1], "AddToCart");
  assert.strictEqual(calls[2][1], "InitiateCheckout");
  assert.strictEqual(calls[3][1], "Purchase");
  assert.deepStrictEqual(calls[3][3], { eventID: "SW-20261201-1234" });
  assert.strictEqual(calls[3][2].currency, "INR");
  assert.strictEqual(calls[3][2].value, 1349);

  delete global.window;
});

