import { NextResponse } from "next/server";
import { BRAND, PRODUCT } from "@/lib/config";
import {
  PLACEHOLDER_REVIEWS,
  computeReviewStats,
  type CustomerReview,
} from "@/lib/reviews";
import { getOrderById, insertReview, listReviews } from "@/lib/server/db";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

export async function GET() {
  const realApproved = await listReviews("approved");

  const activeReviews =
    realApproved.length > 0
      ? realApproved
      : BRAND.SHOW_PLACEHOLDER_REVIEWS
      ? PLACEHOLDER_REVIEWS
      : [];

  const stats = computeReviewStats(activeReviews);
  const usingPlaceholders = realApproved.length === 0 && BRAND.SHOW_PLACEHOLDER_REVIEWS;

  return NextResponse.json({
    reviews: activeReviews,
    stats,
    usingPlaceholders,
    showAggregateRating: realApproved.length >= 5 || BRAND.SHOW_PLACEHOLDER_REVIEWS,
  });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`reviews-post:${ip}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "You've sent a few reviews already. Mind waiting a minute before trying again?" },
      { status: 429 }
    );
  }

  let body: {
    name?: string;
    city?: string;
    email?: string;
    orderId?: string;
    rating?: number;
    title?: string;
    body?: string;
    photos?: string[];
    website?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid review submission." }, { status: 400 });
  }

  if (body.website && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, status: "pending" });
  }

  const name = (body.name || "").trim();
  const title = (body.title || "").trim();
  const text = (body.body || "").trim();
  const rating = Math.round(Number(body.rating));

  if (name.length < 2 || title.length < 3 || text.length < 10) {
    return NextResponse.json(
      { error: "Please share your name, a short headline, and a few words about how you slept." },
      { status: 400 }
    );
  }
  if (Number.isNaN(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Please pick a rating from 1 to 5 stars." }, { status: 400 });
  }

  const photos = Array.isArray(body.photos)
    ? body.photos.filter((p) => typeof p === "string" && p.startsWith("data:image/")).slice(0, 3)
    : [];

  let verifiedOrderId: string | undefined;
  const rawOrderId = (body.orderId || "").trim().toUpperCase();
  const rawEmail = (body.email || "").trim().toLowerCase();
  if (rawOrderId && rawEmail) {
    const matchedOrder = await getOrderById(rawOrderId);
    if (
      matchedOrder &&
      matchedOrder.address.email.toLowerCase() === rawEmail &&
      (matchedOrder.status === "PAID" || matchedOrder.status === "PENDING_COD")
    ) {
      verifiedOrderId = matchedOrder.orderId;
    }
  }

  const parts = name.split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();

  const now = new Date();
  const newReview: CustomerReview = {
    id: `rev-${Date.now()}`,
    ...(verifiedOrderId ? { orderId: verifiedOrderId } : {}),
    name,
    city: (body.city || "India").trim(),
    initials,
    rating,
    date: now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    isoDate: now.toISOString().slice(0, 10),
    title,
    body: text,
    variant: PRODUCT.variantLabel,
    helpfulCount: 0,
    ...(photos.length > 0 ? { photos } : {}),
    status: "pending",
  };

  await insertReview(newReview);

  return NextResponse.json({
    ok: true,
    status: "pending",
    verified: Boolean(verifiedOrderId),
    message: "Thanks for sharing! Your review is saved and will appear once approved.",
  });
}
