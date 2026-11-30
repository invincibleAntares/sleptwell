import { NextResponse } from "next/server";
import { getAdminByEmail } from "@/lib/server/db";
import {
  ADMIN_COOKIE_NAME,
  ALLOWED_ADMIN_EMAIL,
  createAdminSessionToken,
  verifyPassword,
} from "@/lib/server/adminAuth";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`admin-login:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  if (email !== ALLOWED_ADMIN_EMAIL) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const admin = await getAdminByEmail(email);
  if (!admin || !verifyPassword(password, admin.passwordHash)) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = createAdminSessionToken(admin.email);
  const res = NextResponse.json({ ok: true, email: admin.email });
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}

