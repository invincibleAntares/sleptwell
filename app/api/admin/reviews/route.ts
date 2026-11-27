import { NextResponse } from "next/server";
import { listReviews, updateReviewModeration } from "@/lib/server/db";

function isAuthorized(req: Request): boolean {
  const expected = process.env.ADMIN_PASSWORD || "change_me";
  const provided = req.headers.get("x-admin-password") || "";
  return provided === expected;
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const reviews = await listReviews();
  return NextResponse.json({ reviews });
}

export async function PATCH(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    id?: string;
    status?: "approved" | "rejected" | "pending";
    replyText?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Missing review id" }, { status: 400 });
  }

  const reply =
    typeof body.replyText === "string" && body.replyText.trim().length > 0
      ? {
          author: "SleptWell Care Team",
          date: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          body: body.replyText.trim(),
        }
      : undefined;

  const updated = await updateReviewModeration(body.id, {
    status: body.status,
    reply,
  });

  if (!updated) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, review: updated });
}
