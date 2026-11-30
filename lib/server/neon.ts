/**
 * Neon Postgres Serverless HTTP SQL Client
 * Uses the user's DATABASE_URL directly over HTTPS with parameterized queries ($1, $2, ...).
 * Zero native dependencies required.
 */

let schemaReady = false;

export function hasNeonDatabase(): boolean {
  const url = process.env.DATABASE_URL || "";
  return (
    (url.startsWith("postgres://") || url.startsWith("postgresql://")) &&
    !url.includes("REPLACE_ME") &&
    !url.includes("USER:PASSWORD")
  );
}

function getNeonEndpoint(): { endpoint: string; connectionString: string } {
  const connectionString = process.env.DATABASE_URL || "";
  const parsed = new URL(connectionString);
  return {
    endpoint: `https://${parsed.hostname}/sql`,
    connectionString,
  };
}

export async function neonQuery<T = Record<string, unknown>>(
  query: string,
  params: unknown[] = []
): Promise<T[]> {
  const { endpoint, connectionString } = getNeonEndpoint();
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Neon-Connection-String": connectionString,
    },
    body: JSON.stringify({ query, params }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Neon SQL error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { rows?: T[] };
  return Array.isArray(data.rows) ? data.rows : [];
}

export async function ensureNeonSchema(): Promise<void> {
  if (schemaReady || !hasNeonDatabase()) return;

  await neonQuery(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      idempotency_key TEXT UNIQUE,
      razorpay_order_id TEXT UNIQUE,
      razorpay_payment_id TEXT,
      refund_id TEXT,
      refund_amount_paise INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      items JSONB NOT NULL,
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      coupon_code TEXT,
      shipping INTEGER NOT NULL DEFAULT 0,
      cod_fee INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_address JSONB NOT NULL,
      tracking_stage TEXT NOT NULL DEFAULT 'Placed',
      tracking_url TEXT,
      estimated_delivery TEXT NOT NULL DEFAULT '1–3 business days',
      post_payment_done BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      paid_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await neonQuery(`
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS idempotency_key TEXT UNIQUE;
  `);

  await neonQuery(`
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_url TEXT;
  `);

  await neonQuery(`
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await neonQuery(`
    CREATE TABLE IF NOT EXISTS webhook_events (
      event_id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      payload JSONB NOT NULL,
      processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await neonQuery(`
    CREATE TABLE IF NOT EXISTS payments_log (
      id SERIAL PRIMARY KEY,
      order_id TEXT NOT NULL,
      from_status TEXT,
      to_status TEXT NOT NULL,
      source TEXT NOT NULL,
      note TEXT,
      timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await neonQuery(`
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      order_id TEXT,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      initials TEXT NOT NULL,
      rating INTEGER NOT NULL,
      date TEXT NOT NULL,
      iso_date TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      variant TEXT NOT NULL,
      helpful_count INTEGER NOT NULL DEFAULT 0,
      photos JSONB,
      status TEXT NOT NULL DEFAULT 'pending',
      reply JSONB
    );
  `);

  await neonQuery(`
    CREATE TABLE IF NOT EXISTS helpful_votes (
      review_id TEXT NOT NULL,
      voter_token TEXT NOT NULL,
      PRIMARY KEY (review_id, voter_token)
    );
  `);

  schemaReady = true;
}

