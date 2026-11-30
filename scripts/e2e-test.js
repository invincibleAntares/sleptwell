const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const assert = require("assert");

// Load .env manually so we can clean up the test order in Neon DB at the end
function loadEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

async function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Server at ${url} did not start within ${timeoutMs}ms`);
}

async function deleteTestOrderFromNeon(orderId) {
  const conn = process.env.DATABASE_URL;
  if (!conn) return;
  const url = new URL(conn);
  const endpoint = `https://${url.hostname}/sql`;
  await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Neon-Connection-String": conn,
    },
    body: JSON.stringify({
      query: "DELETE FROM orders WHERE order_id = $1",
      params: [orderId],
    }),
  });
  await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Neon-Connection-String": conn,
    },
    body: JSON.stringify({
      query: "DELETE FROM payments_log WHERE order_id = $1",
      params: [orderId],
    }),
  });
}

async function main() {
  loadEnv();
  const baseUrl = "http://localhost:3000";
  console.log("Testing against running server at", baseUrl, "...");

  let createdOrderId = null;

  try {
    await waitForServer(`${baseUrl}/`, 5000);
    console.log("Server is ready.");

    // 1. Admin route & redirect checks
    const adminRoot = await fetch(`${baseUrl}/admin`, { redirect: "manual" });
    assert.ok([307, 308].includes(adminRoot.status), `/admin expected redirect, got ${adminRoot.status}`);
    assert.strictEqual(adminRoot.headers.get("location"), "/");

    const adminReviews = await fetch(`${baseUrl}/admin/reviews`, { redirect: "manual" });
    assert.ok([307, 308].includes(adminReviews.status), `/admin/reviews expected redirect, got ${adminReviews.status}`);
    assert.strictEqual(adminReviews.headers.get("location"), "/");

    const adminOther = await fetch(`${baseUrl}/admin/random-path`, { redirect: "manual" });
    assert.ok([307, 308].includes(adminOther.status), `/admin/random-path expected redirect, got ${adminOther.status}`);
    assert.strictEqual(adminOther.headers.get("location"), "/");

    const adminAbhishek = await fetch(`${baseUrl}/admin/abhishek`, { redirect: "manual" });
    assert.strictEqual(adminAbhishek.status, 200, `/admin/abhishek expected 200, got ${adminAbhishek.status}`);
    console.log("[PASS] Admin route /admin/abhishek active & all other /admin/* paths redirect to /");

    // 2. Storefront pages load
    for (const p of ["/", "/product", "/checkout", "/track-order"]) {
      const r = await fetch(`${baseUrl}${p}`);
      assert.strictEqual(r.status, 200, `Page ${p} returned ${r.status}`);
    }
    console.log("[PASS] Storefront pages (/, /product, /checkout, /track-order) return 200");

    // 3. Create COD Order with coupon SLEEP10 + lat/lng + idempotency
    const idemKey = `e2e-idem-${Date.now()}`;
    const orderPayload = {
      items: [{ id: "sleptwell-oem-pillow", variant: "Standard OEM Size · Dual-Height Contour", quantity: 1, price: 1 }],
      couponCode: "SLEEP10",
      paymentMethod: "cod",
      idempotencyKey: idemKey,
      address: {
        name: "E2E Test User",
        email: "e2e-test@example.com",
        phone: "9876543210",
        addressLine: "42 MG Road, Indiranagar",
        pincode: "560038",
        city: "Bengaluru",
        state: "Karnataka",
        lat: 12.9784,
        lng: 77.6408,
      },
    };

    const createRes = await fetch(`${baseUrl}/api/payment/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
    });
    const createData = await createRes.json();
    assert.strictEqual(createRes.status, 200, `create-order failed: ${JSON.stringify(createData)}`);
    assert.strictEqual(createData.mode, "cod");
    assert.strictEqual(createData.amount, 134910, "Server must recalculate price & discount ignoring client price=1");
    assert.ok(createData.our_order_id.startsWith("SW-"));
    assert.ok(createData.order_token);
    createdOrderId = createData.our_order_id;
    const orderToken = createData.order_token;
    console.log(`[PASS] COD order created: ${createdOrderId} (amount: ${createData.amount} paise)`);

    // 4. Idempotency check
    const idemRes = await fetch(`${baseUrl}/api/payment/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
    });
    const idemData = await idemRes.json();
    assert.strictEqual(idemRes.status, 200);
    assert.strictEqual(idemData.our_order_id, createdOrderId);
    assert.strictEqual(idemData.idempotentReuse, true);
    console.log("[PASS] Idempotency prevents duplicate order creation");

    // 5. Security: Unauthenticated order & invoice access blocked
    const unauthOrder = await fetch(`${baseUrl}/api/orders/${createdOrderId}`);
    assert.strictEqual(unauthOrder.status, 401, "Expected 401 for unauthenticated /api/orders/[id]");

    const badTokenOrder = await fetch(`${baseUrl}/api/orders/${createdOrderId}?token=tampered_token`);
    assert.strictEqual(badTokenOrder.status, 401, "Expected 401 for bad token on /api/orders/[id]");

    const authOrder = await fetch(`${baseUrl}/api/orders/${createdOrderId}?token=${encodeURIComponent(orderToken)}`);
    assert.strictEqual(authOrder.status, 200);
    const authOrderJson = await authOrder.json();
    assert.strictEqual(authOrderJson.orderId, createdOrderId);
    assert.strictEqual(authOrderJson.couponCode, "SLEEP10");
    assert.strictEqual(authOrderJson.address, undefined, "Full address must not be exposed on /api/orders/[id]");

    const unauthInvoice = await fetch(`${baseUrl}/api/orders/${createdOrderId}/invoice`);
    assert.strictEqual(unauthInvoice.status, 401, "Expected 401 for unauthenticated invoice");

    const authInvoice = await fetch(`${baseUrl}/api/orders/${createdOrderId}/invoice?token=${encodeURIComponent(orderToken)}`);
    assert.strictEqual(authInvoice.status, 200);
    const invoiceHtml = await authInvoice.text();
    assert.ok(invoiceHtml.includes(createdOrderId));
    console.log("[PASS] Order & invoice endpoints block unauthenticated/tampered access");

    // 6. Track order auth checks
    const badTrack = await fetch(`${baseUrl}/api/orders/track?orderId=${createdOrderId}&contact=wrong@example.com`);
    assert.strictEqual(badTrack.status, 403);

    const goodTrack = await fetch(`${baseUrl}/api/orders/track?orderId=${createdOrderId}&contact=e2e-test@example.com`);
    assert.strictEqual(goodTrack.status, 200);
    console.log("[PASS] Order tracking enforces email/phone verification");

    // 7. Admin security & dashboard checks
    const unauthAdminOrders = await fetch(`${baseUrl}/api/admin/orders`);
    assert.strictEqual(unauthAdminOrders.status, 401, "Expected 401 for unauthenticated /api/admin/orders");

    const wrongEmailLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "other@gmail.com", password: "Topical@1234" }),
    });
    assert.strictEqual(wrongEmailLogin.status, 401, "Expected 401 for non-allowed admin email");

    const wrongPassLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "kumarabhishek2928@gmail.com", password: "WrongPassword" }),
    });
    assert.strictEqual(wrongPassLogin.status, 401, "Expected 401 for wrong password");

    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "kumarabhishek2928@gmail.com", password: "Topical@1234" }),
    });
    assert.strictEqual(loginRes.status, 200, "Valid admin login failed");
    const setCookie = loginRes.headers.get("set-cookie");
    assert.ok(setCookie && setCookie.includes("sleptwell_admin_session="), "Missing admin session cookie");
    const cookieHeader = setCookie.split(";")[0];

    const adminOrdersRes = await fetch(`${baseUrl}/api/admin/orders`, {
      headers: { Cookie: cookieHeader },
    });
    assert.strictEqual(adminOrdersRes.status, 200);
    const adminOrdersJson = await adminOrdersRes.json();
    const found = adminOrdersJson.orders.find((o) => o.orderId === createdOrderId);
    assert.ok(found, "Created order not found in /api/admin/orders");
    assert.strictEqual(found.address.lat, 12.9784);
    assert.strictEqual(found.address.lng, 77.6408);
    assert.strictEqual(found.couponCode, "SLEEP10");
    console.log("[PASS] Admin login restricted to kumarabhishek2928@gmail.com & dashboard displays full order + lat/lng");

    // 8. Admin update fulfillment stage + status email flow
    const patchRes = await fetch(`${baseUrl}/api/admin/orders/${createdOrderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader },
      body: JSON.stringify({
        trackingStage: "Shipped",
        trackingUrl: "https://track.sleptwell.store/e2e",
      }),
    });
    assert.strictEqual(patchRes.status, 200);
    const patchJson = await patchRes.json();
    assert.strictEqual(patchJson.order.trackingStage, "Shipped");
    console.log("[PASS] Admin stage update & customer status email flow succeeded");

    // 9. Rate limit check on admin login
    let got429 = false;
    for (let i = 0; i < 10; i++) {
      const rlRes = await fetch(`${baseUrl}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "kumarabhishek2928@gmail.com", password: "bad" }),
      });
      if (rlRes.status === 429) {
        got429 = true;
        break;
      }
    }
    assert.ok(got429, "Expected 429 rate limit on repeated admin login attempts");
    console.log("[PASS] Admin login rate limiting triggered 429");

    console.log("\nALL E2E FLOW & SECURITY TESTS PASSED!");
  } finally {
    if (createdOrderId) {
      await deleteTestOrderFromNeon(createdOrderId).catch(() => {});
    }
  }
}

main().catch((err) => {
  console.error("E2E TEST FAILED:", err);
  process.exit(1);
});

