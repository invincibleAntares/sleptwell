"use client";

import React, { useState } from "react";
import type { CustomerReview } from "@/lib/reviews";

export default function AdminReviewsPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [error, setError] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const loadReviews = async (pwd: string) => {
    setError("");
    const res = await fetch("/api/admin/reviews", {
      headers: { "x-admin-password": pwd },
    });
    if (!res.ok) {
      setError("Incorrect admin password.");
      return;
    }
    const data = (await res.json()) as { reviews: CustomerReview[] };
    setReviews(data.reviews);
    setAuthed(true);
  };

  const updateReview = async (
    id: string,
    payload: { status?: "approved" | "rejected"; replyText?: string }
  ) => {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": password,
      },
      body: JSON.stringify({ id, ...payload }),
    });
    if (res.ok) {
      await loadReviews(password);
    }
  };

  if (!authed) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 space-y-5">
        <h1 className="font-serif text-3xl text-espresso">Review Moderation</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadReviews(password);
          }}
          className="p-6 rounded-2xl bg-white-warm border border-sand space-y-4"
        >
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm"
          />
          {error && <p className="text-xs text-clay">{error}</p>}
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold cursor-pointer"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-14 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl text-espresso">Submitted Reviews ({reviews.length})</h1>
      </div>

      {reviews.length === 0 ? (
        <p className="text-sm text-brown">No customer reviews submitted yet.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="p-6 rounded-2xl bg-white-warm border border-sand space-y-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-espresso">
                  {r.name} · {r.rating}★ {r.orderId ? `(Order ${r.orderId})` : ""}
                </span>
                <span className="uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-beige border border-sand">
                  {r.status || "pending"}
                </span>
              </div>
              <p className="font-medium text-espresso">{r.title}</p>
              <p className="text-sm text-brown">{r.body}</p>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => updateReview(r.id, { status: "approved" })}
                  className="px-4 py-1.5 rounded-full bg-moss text-cream text-xs cursor-pointer"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => updateReview(r.id, { status: "rejected" })}
                  className="px-4 py-1.5 rounded-full border border-clay text-clay text-xs cursor-pointer"
                >
                  Reject
                </button>
              </div>

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={replyDrafts[r.id] || ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                  }
                  placeholder="Write a reply from SleptWell..."
                  className="flex-1 min-h-[38px] px-3.5 rounded-full border border-sand bg-cream text-xs"
                />
                <button
                  type="button"
                  onClick={() => updateReview(r.id, { replyText: replyDrafts[r.id] || "" })}
                  className="px-4 rounded-full bg-espresso text-cream text-xs cursor-pointer"
                >
                  Save Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

