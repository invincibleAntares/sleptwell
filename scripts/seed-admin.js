/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const idx = line.indexOf("=");
    if (idx <= 0 || line.trim().startsWith("#")) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

async function main() {
  loadEnv();
  const email = (process.argv[2] || process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.argv[3] || process.env.ADMIN_SEED_PASSWORD || "";
  if (!email || !password) {
    console.error("Usage: node scripts/seed-admin.js <email> <password>");
    process.exit(1);
  }

  const hash = hashPassword(password);
  const now = new Date().toISOString();

  // Seed local JSON fallback
  const dbPath = path.join(process.cwd(), "data", "sleptwell-db.json");
  if (fs.existsSync(dbPath)) {
    const local = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    const admins = Array.isArray(local.admins) ? local.admins : [];
    const existing = admins.find((a) => a.email.toLowerCase() === email);
    if (existing) {
      existing.passwordHash = hash;
    } else {
      admins.push({ email, passwordHash: hash, createdAt: now });
    }
    local.admins = admins;
    fs.writeFileSync(dbPath, JSON.stringify(local, null, 2), "utf8");
  }

  // Seed Neon Postgres if configured
  const dbUrl = process.env.DATABASE_URL || "";
  if (!dbUrl || dbUrl.includes("REPLACE_ME") || dbUrl.includes("USER:PASSWORD")) {
    console.log("Seeded local JSON admin only (no Neon DATABASE_URL).");
    return;
  }

  const parsed = new URL(dbUrl);
  const endpoint = `https://${parsed.hostname}/sql`;

  async function neonQuery(query, params = []) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Neon-Connection-String": dbUrl,
      },
      body: JSON.stringify({ query, params }),
    });
    if (!res.ok) throw new Error(`Neon error (${res.status}): ${await res.text()}`);
    return res.json();
  }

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
  await neonQuery(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS idempotency_key TEXT UNIQUE;`);
  await neonQuery(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_url TEXT;`);
  await neonQuery(`
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await neonQuery(
    `INSERT INTO admins (email, password_hash, created_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [email, hash, now]
  );

  const check = await neonQuery(
    `SELECT email, created_at, length(password_hash) AS hash_length FROM admins WHERE email = $1`,
    [email]
  );
  console.log("Neon admin seeded & verified:", JSON.stringify(check.rows));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

