import fs from "fs";
import path from "path";
import { PRODUCT } from "@/lib/config";
import type { CustomerReview } from "@/lib/reviews";
import type { ServerOrderItem } from "@/lib/server/catalog";
import { ensureNeonSchema, hasNeonDatabase, neonQuery } from "@/lib/server/neon";

export type OrderStatus =
  | "CREATED"
  | "PAID"
  | "FAILED"
  | "PENDING_COD"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED"
  | "CANCELLED";

export type TrackingStage = "Placed" | "Packed" | "Shipped" | "Out for delivery" | "Delivered";

export interface OrderAddress {
  name: string;
  email: string;
  phone: string;
  addressLine: string;
  pincode: string;
  city: string;
  state: string;
  lat?: number | null;
  lng?: number | null;
}

export interface OrderRecord {
  orderId: string;
  idempotencyKey?: string | null;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  refundId?: string | null;
  refundAmountPaise?: number;
  status: OrderStatus;
  paymentMethod: "online" | "cod";
  items: ServerOrderItem[];
  subtotalPaise: number;
  discountPaise: number;
  couponCode: string | null;
  shippingPaise: number;
  codFeePaise: number;
  totalPaise: number;
  address: OrderAddress;
  trackingStage: TrackingStage;
  trackingUrl?: string | null;
  estimatedDelivery: string;
  postPaymentDone: boolean;
  createdAt: string;
  paidAt?: string | null;
  updatedAt: string;
}

export interface PaymentLogEntry {
  orderId: string;
  fromStatus: string | null;
  toStatus: string;
  source: "create" | "callback" | "webhook" | "reconcile" | "admin";
  note?: string | null;
  timestamp: string;
}

export interface AdminRecord {
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface LocalDbSchema {
  orders: OrderRecord[];
  webhookEvents: { eventId: string; eventType: string; processedAt: string }[];
  paymentsLog: PaymentLogEntry[];
  reviews: CustomerReview[];
  helpfulVotes: Record<string, string[]>;
  admins?: AdminRecord[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "sleptwell-db.json");

const INITIAL_LOCAL_DB: LocalDbSchema = {
  orders: [],
  webhookEvents: [],
  paymentsLog: [],
  reviews: [],
  helpfulVotes: {},
  admins: [],
};

function readLocalDb(): LocalDbSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_LOCAL_DB, null, 2), "utf8");
      return structuredClone(INITIAL_LOCAL_DB);
    }
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as Partial<LocalDbSchema>;
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      webhookEvents: Array.isArray(parsed.webhookEvents) ? parsed.webhookEvents : [],
      paymentsLog: Array.isArray(parsed.paymentsLog) ? parsed.paymentsLog : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      helpfulVotes: parsed.helpfulVotes ?? {},
      admins: Array.isArray(parsed.admins) ? parsed.admins : [],
    };
  } catch {
    return structuredClone(INITIAL_LOCAL_DB);
  }
}

function writeLocalDb(db: LocalDbSchema): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Ignore read-only filesystem
  }
}

function mapNeonOrderRow(row: Record<string, unknown>): OrderRecord {
  const addr =
    typeof row.shipping_address === "string"
      ? (JSON.parse(row.shipping_address) as OrderAddress)
      : (row.shipping_address as OrderAddress);
  const items =
    typeof row.items === "string"
      ? (JSON.parse(row.items) as ServerOrderItem[])
      : (row.items as ServerOrderItem[]);

  return {
    orderId: String(row.id),
    razorpayOrderId: row.razorpay_order_id ? String(row.razorpay_order_id) : null,
    razorpayPaymentId: row.razorpay_payment_id ? String(row.razorpay_payment_id) : null,
    refundId: row.refund_id ? String(row.refund_id) : null,
    refundAmountPaise: Number(row.refund_amount_paise ?? 0),
    status: row.status as OrderStatus,
    paymentMethod: row.payment_method as "online" | "cod",
    items,
    subtotalPaise: Number(row.subtotal),
    discountPaise: Number(row.discount),
    couponCode: row.coupon_code ? String(row.coupon_code) : null,
    shippingPaise: Number(row.shipping),
    codFeePaise: Number(row.cod_fee),
    totalPaise: Number(row.total),
    address: addr,
    trackingStage: (row.tracking_stage as TrackingStage) || "Placed",
    trackingUrl: row.tracking_url ? String(row.tracking_url) : null,
    estimatedDelivery: String(row.estimated_delivery || "1–3 business days"),
    postPaymentDone: Boolean(row.post_payment_done),
    createdAt: new Date(String(row.created_at)).toISOString(),
    paidAt: row.paid_at ? new Date(String(row.paid_at)).toISOString() : null,
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

export async function createOrderRecord(order: OrderRecord): Promise<void> {
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(
      `INSERT INTO orders (
        id, idempotency_key, razorpay_order_id, status, payment_method, items,
        subtotal, discount, coupon_code, shipping, cod_fee, total,
        customer_name, customer_email, customer_phone, shipping_address,
        tracking_stage, estimated_delivery, post_payment_done, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::jsonb,$17,$18,$19,$20,$21)
      ON CONFLICT (idempotency_key) DO NOTHING
      RETURNING id`,
      [
        order.orderId,
        order.idempotencyKey ?? null,
        order.razorpayOrderId ?? null,
        order.status,
        order.paymentMethod,
        JSON.stringify(order.items),
        order.subtotalPaise,
        order.discountPaise,
        order.couponCode,
        order.shippingPaise,
        order.codFeePaise,
        order.totalPaise,
        order.address.name,
        order.address.email,
        order.address.phone,
        JSON.stringify(order.address),
        order.trackingStage,
        order.estimatedDelivery,
        order.postPaymentDone,
        order.createdAt,
        order.updatedAt,
      ]
    );
    if (rows.length > 0) {
      await neonQuery(
        `INSERT INTO payments_log (order_id, from_status, to_status, source, note, timestamp)
         VALUES ($1, NULL, $2, 'create', NULL, $3)`,
        [order.orderId, order.status, order.createdAt]
      );
    }
    return;
  }

  const db = readLocalDb();
  if (order.idempotencyKey && db.orders.some((o) => o.idempotencyKey === order.idempotencyKey)) {
    return;
  }
  db.orders.unshift(order);
  db.paymentsLog.push({
    orderId: order.orderId,
    fromStatus: null,
    toStatus: order.status,
    source: "create",
    timestamp: order.createdAt,
  });
  writeLocalDb(db);
}

export async function getOrderByIdempotencyKey(
  idempotencyKey: string
): Promise<OrderRecord | null> {
  if (!idempotencyKey) return null;
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(`SELECT * FROM orders WHERE idempotency_key = $1 LIMIT 1`, [
      idempotencyKey,
    ]);
    return rows[0] ? mapNeonOrderRow(rows[0]) : null;
  }
  const db = readLocalDb();
  return db.orders.find((o) => o.idempotencyKey === idempotencyKey) ?? null;
}

export async function setOrderRazorpayId(orderId: string, razorpayOrderId: string): Promise<void> {
  const now = new Date().toISOString();
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    await neonQuery(`UPDATE orders SET razorpay_order_id = $1, updated_at = $2 WHERE id = $3`, [
      razorpayOrderId,
      now,
      orderId,
    ]);
    return;
  }
  const db = readLocalDb();
  const order = db.orders.find((o) => o.orderId === orderId);
  if (order) {
    order.razorpayOrderId = razorpayOrderId;
    order.updatedAt = now;
    writeLocalDb(db);
  }
}

export async function getOrderById(orderId: string): Promise<OrderRecord | null> {
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(`SELECT * FROM orders WHERE UPPER(id) = UPPER($1) LIMIT 1`, [
      orderId,
    ]);
    return rows[0] ? mapNeonOrderRow(rows[0]) : null;
  }
  const db = readLocalDb();
  return db.orders.find((o) => o.orderId.toUpperCase() === orderId.toUpperCase()) ?? null;
}

export async function getOrderByRazorpayOrderId(
  razorpayOrderId: string
): Promise<OrderRecord | null> {
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(`SELECT * FROM orders WHERE razorpay_order_id = $1 LIMIT 1`, [
      razorpayOrderId,
    ]);
    return rows[0] ? mapNeonOrderRow(rows[0]) : null;
  }
  const db = readLocalDb();
  return db.orders.find((o) => o.razorpayOrderId === razorpayOrderId) ?? null;
}

export async function getOrderByPaymentId(paymentId: string): Promise<OrderRecord | null> {
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(`SELECT * FROM orders WHERE razorpay_payment_id = $1 LIMIT 1`, [
      paymentId,
    ]);
    return rows[0] ? mapNeonOrderRow(rows[0]) : null;
  }
  const db = readLocalDb();
  return db.orders.find((o) => o.razorpayPaymentId === paymentId) ?? null;
}

export async function markOrderPaid({
  orderId,
  paymentId,
  source,
}: {
  orderId: string;
  paymentId: string;
  source: "callback" | "webhook" | "reconcile";
}): Promise<{ updated: boolean; order: OrderRecord | null }> {
  const now = new Date().toISOString();
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const existing = await getOrderById(orderId);
    if (!existing) return { updated: false, order: null };
    if (existing.status === "PAID") return { updated: false, order: existing };

    const rows = await neonQuery(
      `UPDATE orders
       SET status = 'PAID', razorpay_payment_id = $1, paid_at = $2, updated_at = $2
       WHERE id = $3 AND status <> 'PAID'
       RETURNING *`,
      [paymentId, now, orderId]
    );
    if (rows.length === 0) {
      return { updated: false, order: await getOrderById(orderId) };
    }
    await neonQuery(
      `INSERT INTO payments_log (order_id, from_status, to_status, source, note, timestamp)
       VALUES ($1, $2, 'PAID', $3, $4, $5)`,
      [orderId, existing.status, source, paymentId, now]
    );
    return { updated: true, order: mapNeonOrderRow(rows[0]) };
  }

  const db = readLocalDb();
  const order = db.orders.find((o) => o.orderId === orderId);
  if (!order) return { updated: false, order: null };
  if (order.status === "PAID") return { updated: false, order };
  const prev = order.status;
  order.status = "PAID";
  order.razorpayPaymentId = paymentId;
  order.paidAt = now;
  order.updatedAt = now;
  db.paymentsLog.push({
    orderId,
    fromStatus: prev,
    toStatus: "PAID",
    source,
    note: paymentId,
    timestamp: now,
  });
  writeLocalDb(db);
  return { updated: true, order };
}

export async function markOrderFailed({
  orderId,
  source,
  note,
}: {
  orderId: string;
  source: "callback" | "webhook";
  note?: string;
}): Promise<boolean> {
  const now = new Date().toISOString();
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const existing = await getOrderById(orderId);
    if (!existing || existing.status === "PAID") return false;
    await neonQuery(
      `UPDATE orders SET status = 'FAILED', updated_at = $1 WHERE id = $2 AND status <> 'PAID'`,
      [now, orderId]
    );
    await neonQuery(
      `INSERT INTO payments_log (order_id, from_status, to_status, source, note, timestamp)
       VALUES ($1, $2, 'FAILED', $3, $4, $5)`,
      [orderId, existing.status, source, note ?? null, now]
    );
    return true;
  }

  const db = readLocalDb();
  const order = db.orders.find((o) => o.orderId === orderId);
  if (!order || order.status === "PAID") return false;
  const prev = order.status;
  order.status = "FAILED";
  order.updatedAt = now;
  db.paymentsLog.push({
    orderId,
    fromStatus: prev,
    toStatus: "FAILED",
    source,
    note,
    timestamp: now,
  });
  writeLocalDb(db);
  return true;
}

export async function markOrderRefund({
  orderId,
  refundId,
  refundAmountPaise,
  source,
}: {
  orderId: string;
  refundId: string;
  refundAmountPaise: number;
  source: "webhook" | "admin";
}): Promise<void> {
  const now = new Date().toISOString();
  const existing = await getOrderById(orderId);
  if (!existing) return;
  const nextStatus: OrderStatus =
    refundAmountPaise > 0 && refundAmountPaise < existing.totalPaise
      ? "PARTIALLY_REFUNDED"
      : "REFUNDED";

  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    await neonQuery(
      `UPDATE orders SET status = $1, refund_id = $2, refund_amount_paise = $3, updated_at = $4 WHERE id = $5`,
      [nextStatus, refundId, refundAmountPaise, now, orderId]
    );
    await neonQuery(
      `INSERT INTO payments_log (order_id, from_status, to_status, source, note, timestamp)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [orderId, existing.status, nextStatus, source, refundId, now]
    );
    return;
  }

  const db = readLocalDb();
  const order = db.orders.find((o) => o.orderId === orderId);
  if (!order) return;
  const prev = order.status;
  order.status = nextStatus;
  order.refundId = refundId;
  order.refundAmountPaise = refundAmountPaise;
  order.updatedAt = now;
  db.paymentsLog.push({
    orderId,
    fromStatus: prev,
    toStatus: nextStatus,
    source,
    note: refundId,
    timestamp: now,
  });
  writeLocalDb(db);
}

export async function claimPostPaymentOnce(orderId: string): Promise<boolean> {
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(
      `UPDATE orders SET post_payment_done = TRUE WHERE id = $1 AND post_payment_done = FALSE RETURNING id`,
      [orderId]
    );
    return rows.length > 0;
  }
  const db = readLocalDb();
  const order = db.orders.find((o) => o.orderId === orderId);
  if (!order || order.postPaymentDone) return false;
  order.postPaymentDone = true;
  writeLocalDb(db);
  return true;
}

export async function recordWebhookEventOnce(
  eventId: string,
  eventType: string,
  payload: string
): Promise<boolean> {
  const now = new Date().toISOString();
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(
      `INSERT INTO webhook_events (event_id, event_type, payload, processed_at)
       VALUES ($1, $2, $3::jsonb, $4)
       ON CONFLICT (event_id) DO NOTHING
       RETURNING event_id`,
      [eventId, eventType, payload, now]
    );
    return rows.length > 0;
  }

  const db = readLocalDb();
  if (db.webhookEvents.some((e) => e.eventId === eventId)) return false;
  db.webhookEvents.push({ eventId, eventType, processedAt: now });
  writeLocalDb(db);
  return true;
}

export async function getStaleCreatedOrders(olderThanMinutes = 15): Promise<OrderRecord[]> {
  const cutoff = new Date(Date.now() - olderThanMinutes * 60_000).toISOString();
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(
      `SELECT * FROM orders WHERE status = 'CREATED' AND razorpay_order_id IS NOT NULL AND created_at < $1`,
      [cutoff]
    );
    return rows.map(mapNeonOrderRow);
  }
  const db = readLocalDb();
  return db.orders.filter(
    (o) => o.status === "CREATED" && o.razorpayOrderId && o.createdAt < cutoff
  );
}

export async function cancelVeryOldOrders(olderThanHours = 24): Promise<number> {
  const cutoff = new Date(Date.now() - olderThanHours * 3600_000).toISOString();
  const now = new Date().toISOString();
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(
      `UPDATE orders SET status = 'CANCELLED', updated_at = $1 WHERE status = 'CREATED' AND created_at < $2 RETURNING id`,
      [now, cutoff]
    );
    for (const r of rows) {
      await neonQuery(
        `INSERT INTO payments_log (order_id, from_status, to_status, source, note, timestamp)
         VALUES ($1, 'CREATED', 'CANCELLED', 'reconcile', '24h timeout', $2)`,
        [String(r.id), now]
      );
    }
    return rows.length;
  }
  const db = readLocalDb();
  let count = 0;
  for (const o of db.orders) {
    if (o.status === "CREATED" && o.createdAt < cutoff) {
      o.status = "CANCELLED";
      o.updatedAt = now;
      db.paymentsLog.push({
        orderId: o.orderId,
        fromStatus: "CREATED",
        toStatus: "CANCELLED",
        source: "reconcile",
        note: "24h timeout",
        timestamp: now,
      });
      count += 1;
    }
  }
  if (count > 0) writeLocalDb(db);
  return count;
}

// --- Reviews Repository ---

function mapNeonReviewRow(row: Record<string, unknown>): CustomerReview {
  return {
    id: String(row.id),
    ...(row.order_id ? { orderId: String(row.order_id) } : {}),
    name: String(row.name),
    city: String(row.city),
    initials: String(row.initials),
    rating: Number(row.rating),
    date: String(row.date),
    isoDate: String(row.iso_date),
    title: String(row.title),
    body: String(row.body),
    variant: String(row.variant),
    helpfulCount: Number(row.helpful_count ?? 0),
    ...(row.photos
      ? {
          photos:
            typeof row.photos === "string"
              ? (JSON.parse(row.photos) as string[])
              : (row.photos as string[]),
        }
      : {}),
    status: (row.status as CustomerReview["status"]) ?? "pending",
    ...(row.reply
      ? {
          reply:
            typeof row.reply === "string"
              ? (JSON.parse(row.reply) as CustomerReview["reply"])
              : (row.reply as CustomerReview["reply"]),
        }
      : {}),
  };
}

export async function listReviews(statusFilter?: "approved"): Promise<CustomerReview[]> {
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = statusFilter
      ? await neonQuery(`SELECT * FROM reviews WHERE status = $1 ORDER BY iso_date DESC`, [
          statusFilter,
        ])
      : await neonQuery(`SELECT * FROM reviews ORDER BY iso_date DESC`);
    return rows.map(mapNeonReviewRow);
  }
  const db = readLocalDb();
  return statusFilter ? db.reviews.filter((r) => r.status === statusFilter) : db.reviews;
}

export async function insertReview(review: CustomerReview): Promise<void> {
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    await neonQuery(
      `INSERT INTO reviews (
        id, order_id, name, city, initials, rating, date, iso_date,
        title, body, variant, helpful_count, photos, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14)`,
      [
        review.id,
        review.orderId ?? null,
        review.name,
        review.city,
        review.initials,
        review.rating,
        review.date,
        review.isoDate,
        review.title,
        review.body,
        review.variant,
        review.helpfulCount,
        review.photos ? JSON.stringify(review.photos) : null,
        review.status ?? "pending",
      ]
    );
    return;
  }
  const db = readLocalDb();
  db.reviews.unshift(review);
  writeLocalDb(db);
}

export async function updateReviewModeration(
  id: string,
  updates: { status?: CustomerReview["status"]; reply?: CustomerReview["reply"] }
): Promise<CustomerReview | null> {
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(`SELECT * FROM reviews WHERE id = $1 LIMIT 1`, [id]);
    if (!rows[0]) return null;
    const current = mapNeonReviewRow(rows[0]);
    const nextStatus = updates.status ?? current.status ?? "pending";
    const nextReply = updates.reply ?? current.reply ?? null;
    const updated = await neonQuery(
      `UPDATE reviews SET status = $1, reply = $2::jsonb WHERE id = $3 RETURNING *`,
      [nextStatus, nextReply ? JSON.stringify(nextReply) : null, id]
    );
    return updated[0] ? mapNeonReviewRow(updated[0]) : null;
  }
  const db = readLocalDb();
  const rev = db.reviews.find((r) => r.id === id);
  if (!rev) return null;
  if (updates.status) rev.status = updates.status;
  if (updates.reply) rev.reply = updates.reply;
  writeLocalDb(db);
  return rev;
}

export async function recordHelpfulVote(reviewId: string, voterToken: string): Promise<boolean> {
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const inserted = await neonQuery(
      `INSERT INTO helpful_votes (review_id, voter_token) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING review_id`,
      [reviewId, voterToken]
    );
    if (inserted.length === 0) return false;
    await neonQuery(`UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = $1`, [
      reviewId,
    ]);
    return true;
  }
  const db = readLocalDb();
  const voters = db.helpfulVotes[reviewId] ?? [];
  if (voters.includes(voterToken)) return false;
  voters.push(voterToken);
  db.helpfulVotes[reviewId] = voters;
  const rev = db.reviews.find((r) => r.id === reviewId);
  if (rev) rev.helpfulCount += 1;
  writeLocalDb(db);
  return true;
}

export async function listAllOrders(): Promise<OrderRecord[]> {
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 200`);
    return rows.map(mapNeonOrderRow);
  }
  const db = readLocalDb();
  return [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateOrderFulfillment({
  orderId,
  trackingStage,
  trackingUrl,
  status,
}: {
  orderId: string;
  trackingStage?: TrackingStage;
  trackingUrl?: string | null;
  status?: OrderStatus;
}): Promise<OrderRecord | null> {
  const existing = await getOrderById(orderId);
  if (!existing) return null;

  const now = new Date().toISOString();
  const nextStage = trackingStage ?? existing.trackingStage;
  const nextUrl = trackingUrl !== undefined ? trackingUrl : existing.trackingUrl ?? null;
  const nextStatus = status ?? existing.status;
  const paidAt =
    nextStatus === "PAID" && !existing.paidAt ? now : existing.paidAt ?? null;

  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(
      `UPDATE orders
       SET tracking_stage = $1, tracking_url = $2, status = $3, paid_at = $4, updated_at = $5
       WHERE UPPER(id) = UPPER($6)
       RETURNING *`,
      [nextStage, nextUrl, nextStatus, paidAt, now, existing.orderId]
    );
    if (nextStatus !== existing.status) {
      await neonQuery(
        `INSERT INTO payments_log (order_id, from_status, to_status, source, note, timestamp)
         VALUES ($1, $2, $3, 'admin', $4, $5)`,
        [existing.orderId, existing.status, nextStatus, `stage:${nextStage}`, now]
      );
    }
    return rows[0] ? mapNeonOrderRow(rows[0]) : null;
  }

  const db = readLocalDb();
  const order = db.orders.find((o) => o.orderId.toUpperCase() === orderId.toUpperCase());
  if (!order) return null;
  const prevStatus = order.status;
  order.trackingStage = nextStage;
  order.trackingUrl = nextUrl;
  order.status = nextStatus;
  order.paidAt = paidAt;
  order.updatedAt = now;
  if (prevStatus !== nextStatus) {
    db.paymentsLog.push({
      orderId: order.orderId,
      fromStatus: prevStatus,
      toStatus: nextStatus,
      source: "admin",
      note: `stage:${nextStage}`,
      timestamp: now,
    });
  }
  writeLocalDb(db);
  return order;
}

export async function getAdminByEmail(email: string): Promise<AdminRecord | null> {
  const cleanEmail = email.trim().toLowerCase();
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    const rows = await neonQuery(`SELECT * FROM admins WHERE LOWER(email) = $1 LIMIT 1`, [
      cleanEmail,
    ]);
    if (!rows[0]) return null;
    return {
      email: String(rows[0].email),
      passwordHash: String(rows[0].password_hash),
      createdAt: new Date(String(rows[0].created_at)).toISOString(),
    };
  }
  const db = readLocalDb();
  return (db.admins ?? []).find((a) => a.email.toLowerCase() === cleanEmail) ?? null;
}

export async function upsertAdminUser(email: string, passwordHash: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  const now = new Date().toISOString();
  if (hasNeonDatabase()) {
    await ensureNeonSchema();
    await neonQuery(
      `INSERT INTO admins (email, password_hash, created_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [cleanEmail, passwordHash, now]
    );
    return;
  }
  const db = readLocalDb();
  const admins = db.admins ?? [];
  const existing = admins.find((a) => a.email.toLowerCase() === cleanEmail);
  if (existing) {
    existing.passwordHash = passwordHash;
  } else {
    admins.push({ email: cleanEmail, passwordHash, createdAt: now });
  }
  db.admins = admins;
  writeLocalDb(db);
}
