"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BRAND } from "@/lib/config";
import {
  PLACEHOLDER_REVIEWS,
  computeReviewStats,
  type CustomerReview,
} from "@/lib/reviews";
import { useStore } from "@/components/StoreProvider";
import { CheckIcon, CloseIcon, StarIcon, StarsRow, ThumbsUpIcon } from "@/components/Icons";

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getVoterToken(): string {
  try {
    const existing = window.localStorage.getItem("sleptwell_voter_token");
    if (existing) return existing;
    const created = `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem("sleptwell_voter_token", created);
    return created;
  } catch {
    return `v_${Date.now()}`;
  }
}

export function ReviewsSection() {
  const { showToast } = useStore();

  const [reviews, setReviews] = useState<CustomerReview[]>(
    BRAND.SHOW_PLACEHOLDER_REVIEWS ? PLACEHOLDER_REVIEWS : []
  );
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [quickFilter, setQuickFilter] = useState<"recent" | "highest" | "photos">("recent");
  const [sortOrder, setSortOrder] = useState<"recent" | "highest" | "helpful">("recent");
  const [visibleCount, setVisibleCount] = useState(6);
  const [helpfulIds, setHelpfulIds] = useState<Record<string, boolean>>({});
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  // Write a review modal state
  const [writeOpen, setWriteOpen] = useState(false);
  const [newStars, setNewStars] = useState(5);
  const [rName, setRName] = useState("");
  const [rCity, setRCity] = useState("");
  const [rEmail, setREmail] = useState("");
  const [rOrderId, setROrderId] = useState("");
  const [rTitle, setRTitle] = useState("");
  const [rBody, setRBody] = useState("");
  const [rHoneypot, setRHoneypot] = useState("");
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/reviews")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { reviews?: CustomerReview[] } | null) => {
        if (data && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxSrc(null);
        setWriteOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const stats = useMemo(() => computeReviewStats(reviews), [reviews]);
  const displayAverage = BRAND.SHOW_PLACEHOLDER_REVIEWS ? BRAND.rating : stats.average;
  const displayTotal = BRAND.SHOW_PLACEHOLDER_REVIEWS
    ? Math.max(BRAND.reviewCount, stats.total)
    : stats.total;

  const filteredReviews = useMemo(() => {
    let list = [...reviews];
    if (starFilter !== null) list = list.filter((r) => r.rating === starFilter);
    if (quickFilter === "photos") list = list.filter((r) => r.photos && r.photos.length > 0);

    const effectiveSort = quickFilter === "highest" ? "highest" : sortOrder;
    if (effectiveSort === "highest") {
      list.sort((a, b) => b.rating - a.rating || b.helpfulCount - a.helpfulCount);
    } else if (effectiveSort === "helpful") {
      list.sort((a, b) => b.helpfulCount - a.helpfulCount);
    } else {
      list.sort((a, b) => b.isoDate.localeCompare(a.isoDate));
    }
    return list;
  }, [reviews, starFilter, quickFilter, sortOrder]);

  const visibleReviews = filteredReviews.slice(0, visibleCount);

  const handleHelpful = async (id: string) => {
    if (helpfulIds[id]) return;
    setHelpfulIds((prev) => ({ ...prev, [id]: true }));
    try {
      await fetch(`/api/reviews/${encodeURIComponent(id)}/helpful`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voterToken: getVoterToken() }),
      });
    } catch {
      // Ignore network error
    }
  };

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files) return;
    const allowed = Array.from(files).slice(0, 3 - photoPreviews.length);
    for (const file of allowed) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        showToast("Please upload JPG, PNG, or WebP images only.", "error");
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast("Each image should be under 5 MB.", "error");
        continue;
      }
      try {
        const compressed = await compressImageFile(file);
        setPhotoPreviews((prev) => [...prev, compressed].slice(0, 3));
      } catch {
        showToast("Couldn't read that image. Mind trying another?", "error");
      }
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: rName,
          city: rCity,
          email: rEmail,
          orderId: rOrderId,
          rating: newStars,
          title: rTitle,
          body: rBody,
          photos: photoPreviews,
          website: rHoneypot,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok) {
        showToast(data.error || "Couldn't save your review right now.", "error");
      } else {
        setWriteOpen(false);
        setRName("");
        setRCity("");
        setREmail("");
        setROrderId("");
        setRTitle("");
        setRBody("");
        setPhotoPreviews([]);
        showToast(data.message || "Thanks! Your review is pending approval.", "success");
      }
    } catch {
      showToast("Network hiccup—please try submitting again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="py-14 lg:py-24 bg-beige/60 border-y border-sand reveal"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
            Sleeper Feedback
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-espresso">
            Honest reviews from real bedrooms
          </h2>
        </div>

        {reviews.length === 0 ? (
          <div className="max-w-xl mx-auto p-10 rounded-2xl bg-white-warm border border-sand text-center space-y-4 shadow-[0_10px_30px_rgba(59,42,32,0.05)]">
            <h3 className="font-serif text-2xl text-espresso">
              Be the first to share how you&apos;re sleeping
            </h3>
            <p className="text-sm text-brown">
              We only publish real, verified feedback—no fake numbers. Tried the SleptWell pillow?
              Tell us how your neck feels.
            </p>
            <button
              type="button"
              onClick={() => setWriteOpen(true)}
              className="min-h-[46px] px-8 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold hover:bg-brown transition-colors cursor-pointer"
            >
              Write a Review
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 1 Whole Full-Width Filter & Sort Bar Above */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-white-warm border border-sand shadow-[0_6px_20px_rgba(59,42,32,0.04)] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                {(
                  [
                    { id: "recent", label: "Most recent" },
                    { id: "highest", label: "Highest rated" },
                    { id: "photos", label: "With photos" },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setQuickFilter(chip.id)}
                    className={`min-h-[38px] px-4 rounded-full text-xs font-medium border inline-flex items-center justify-center transition-colors cursor-pointer ${
                      quickFilter === chip.id
                        ? "bg-espresso text-cream border-espresso"
                        : "bg-cream text-espresso border-sand hover:border-brown"
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-center shrink-0">
                <select
                  aria-label="Sort reviews"
                  value={sortOrder}
                  onChange={(e) =>
                    setSortOrder(e.target.value as "recent" | "highest" | "helpful")
                  }
                  className="min-h-[38px] px-4 rounded-full bg-cream border border-sand text-xs text-espresso focus:border-caramel focus:outline-none cursor-pointer"
                >
                  <option value="recent">Sort: Most Recent</option>
                  <option value="highest">Sort: Highest Rated</option>
                  <option value="helpful">Sort: Most Helpful</option>
                </select>
              </div>
            </div>

            {/* Below: Two Columns Starting Flush — Summary/Filter Box on Left, Reviews on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Summary & Star Filter Box */}
              <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-white-warm border border-sand shadow-[0_10px_30px_rgba(59,42,32,0.06)] space-y-6 lg:sticky lg:top-28">
                <div className="flex items-baseline gap-4">
                  <span className="font-serif text-6xl font-semibold text-espresso leading-none">
                    {displayAverage.toFixed(1)}
                  </span>
                  <div>
                    <StarsRow rating={displayAverage} className="w-4 h-4" />
                    <p className="text-xs text-brown mt-1.5">
                      Based on {displayTotal} {displayTotal === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {stats.breakdown.map((row) => {
                    const isSelected = starFilter === row.stars;
                    return (
                      <button
                        key={row.stars}
                        type="button"
                        onClick={() => setStarFilter(isSelected ? null : row.stars)}
                        className={`w-full flex items-center gap-3 text-xs py-1 px-2 rounded-lg transition-colors cursor-pointer ${
                          isSelected ? "bg-beige font-semibold" : "hover:bg-beige/60"
                        }`}
                      >
                        <span className="w-8 text-left text-espresso">{row.stars} ★</span>
                        <span className="flex-1 h-2 rounded-full bg-sand overflow-hidden">
                          <span
                            className="block h-full bg-caramel rounded-full"
                            style={{ width: `${row.percentage}%` }}
                          />
                        </span>
                        <span className="w-9 text-right text-brown">{row.percentage}%</span>
                      </button>
                    );
                  })}
                </div>

                {starFilter !== null && (
                  <button
                    type="button"
                    onClick={() => setStarFilter(null)}
                    className="text-xs text-caramel underline underline-offset-4 cursor-pointer"
                  >
                    Clear {starFilter}★ filter
                  </button>
                )}

                <div className="pt-2 border-t border-sand space-y-4">
                  <button
                    type="button"
                    onClick={() => setWriteOpen(true)}
                    className="w-full min-h-[46px] rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-medium hover:bg-brown transition-colors cursor-pointer"
                  >
                    Write a Review
                  </button>
                </div>
              </div>

              {/* Right: Review List */}
              <div className="lg:col-span-7 space-y-4">
                {visibleReviews.length === 0 ? (
                  <div className="p-10 rounded-2xl bg-white-warm border border-sand text-center text-sm text-brown">
                    No reviews match that filter yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {visibleReviews.map((rev) => {
                      const hasVoted = Boolean(helpfulIds[rev.id]);
                      const count = rev.helpfulCount + (hasVoted ? 1 : 0);
                      return (
                        <article
                          key={rev.id}
                          className="p-6 rounded-2xl bg-white-warm border border-sand shadow-[0_6px_20px_rgba(59,42,32,0.04)] space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-caramel text-cream text-xs font-semibold flex items-center justify-center shrink-0">
                                {rev.initials}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-medium text-espresso">
                                    {rev.name}
                                    {rev.city ? ` · ${rev.city}` : ""}
                                  </span>
                                  {rev.orderId && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-moss/10 text-moss text-[10px] font-medium">
                                      <CheckIcon className="w-3 h-3" />
                                      Verified Buyer
                                    </span>
                                  )}
                                </div>
                                <StarsRow rating={rev.rating} className="w-3.5 h-3.5 mt-0.5" />
                              </div>
                            </div>
                            <span className="text-xs text-brown">{rev.date}</span>
                          </div>

                          <h4 className="font-semibold text-base text-espresso">{rev.title}</h4>
                          <p className="text-sm text-brown leading-relaxed">{rev.body}</p>

                          {rev.photos && rev.photos.length > 0 && (
                            <div className="flex gap-2.5 pt-1">
                              {rev.photos.map((src, i) => (
                                <button
                                  key={`${rev.id}-photo-${i}`}
                                  type="button"
                                  onClick={() => setLightboxSrc(src)}
                                  aria-label={`View customer photo from ${rev.name}`}
                                  className="w-16 h-16 rounded-xl overflow-hidden border border-sand hover:border-caramel cursor-pointer"
                                >
                                  <img
                                    src={src}
                                    alt={`Photo shared by ${rev.name}`}
                                    loading="lazy"
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-sand/60">
                            <span className="text-xs text-brown">{rev.variant}</span>
                            <button
                              type="button"
                              onClick={() => handleHelpful(rev.id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-colors cursor-pointer ${
                                hasVoted
                                  ? "bg-beige border-caramel text-espresso font-medium"
                                  : "bg-cream border-sand text-brown hover:border-brown"
                              }`}
                            >
                              <ThumbsUpIcon className="w-3.5 h-3.5" />
                              Helpful ({count})
                            </button>
                          </div>

                          {rev.reply && (
                            <div className="mt-3 p-4 rounded-xl bg-beige/70 border-l-2 border-caramel space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-espresso">
                                  Reply from SleptWell
                                </span>
                                <span className="text-brown">{rev.reply.date}</span>
                              </div>
                              <p className="text-xs text-brown leading-relaxed">{rev.reply.body}</p>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}

                {visibleCount < filteredReviews.length && (
                  <div className="pt-4 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 6)}
                      className="min-h-[46px] px-8 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.12em] font-medium hover:bg-espresso hover:text-cream transition-colors cursor-pointer"
                    >
                      Load more reviews
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-50 bg-espresso/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Customer photo preview"
          onClick={() => setLightboxSrc(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Close photo"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-cream/15 text-cream flex items-center justify-center cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
          <img
            src={lightboxSrc}
            alt="Customer review photo"
            className="max-h-[82vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}

      {/* Write a Review Modal */}
      {writeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Write a review"
        >
          <div
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
            onClick={() => setWriteOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-cream border border-sand p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-sand">
              <h3 className="font-serif text-2xl font-medium text-espresso">Share Your Review</h3>
              <button
                type="button"
                onClick={() => setWriteOpen(false)}
                aria-label="Close review form"
                className="w-10 h-10 rounded-full hover:bg-beige flex items-center justify-center text-espresso cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
              {/* Honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={rHoneypot}
                onChange={(e) => setRHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-brown font-medium mb-2">
                  Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setNewStars(s)}
                      aria-label={`${s} stars`}
                      className="p-1 text-caramel cursor-pointer"
                    >
                      <StarIcon filled={s <= newStars} className="w-6 h-6" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  type="text"
                  value={rName}
                  onChange={(e) => setRName(e.target.value)}
                  placeholder="Your name (e.g. Rohan K.)"
                  className="min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
                />
                <input
                  type="text"
                  value={rCity}
                  onChange={(e) => setRCity(e.target.value)}
                  placeholder="City (optional)"
                  className="min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  value={rEmail}
                  onChange={(e) => setREmail(e.target.value)}
                  placeholder="Order email (for Verified badge)"
                  className="min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
                />
                <input
                  type="text"
                  value={rOrderId}
                  onChange={(e) => setROrderId(e.target.value)}
                  placeholder="Order ID (optional, e.g. SW-20261130-1234)"
                  className="min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
                />
              </div>

              <input
                required
                type="text"
                value={rTitle}
                onChange={(e) => setRTitle(e.target.value)}
                placeholder="Short headline"
                className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
              />
              <textarea
                required
                rows={3}
                value={rBody}
                onChange={(e) => setRBody(e.target.value)}
                placeholder="How do you sleep (back/side)? How did the first week feel?"
                className="w-full p-4 rounded-2xl border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
              />

              <div>
                <label className="block text-xs text-brown mb-1.5">
                  Optional photos (up to 3, max 5 MB each · JPG/PNG/WebP)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handlePhotoUpload(e.target.files)}
                  className="text-xs text-brown"
                />
                {photoPreviews.length > 0 && (
                  <div className="mt-2 flex gap-2">
                    {photoPreviews.map((src, idx) => (
                      <img
                        key={idx}
                        src={src}
                        alt={`Upload preview ${idx + 1}`}
                        className="w-14 h-14 rounded-xl object-cover border border-sand"
                      />
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] rounded-full bg-espresso text-cream text-sm font-medium hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Saving..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
