"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BRAND, IMAGES } from "@/lib/config";
import { RATING_BREAKDOWN, REVIEWS_DATA } from "@/lib/reviews";
import { useStore } from "@/components/StoreProvider";
import { CheckIcon, CloseIcon, StarIcon, StarsRow, ThumbsUpIcon } from "@/components/Icons";

export function ReviewsSection() {
  const { showToast } = useStore();

  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [quickFilter, setQuickFilter] = useState<"recent" | "highest" | "photos">("recent");
  const [sortOrder, setSortOrder] = useState<"recent" | "highest" | "helpful">("recent");
  const [visibleCount, setVisibleCount] = useState(6);
  const [helpfulIds, setHelpfulIds] = useState<Record<string, boolean>>({});

  // Photo lightbox
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  // Write a review modal
  const [writeOpen, setWriteOpen] = useState(false);
  const [newStars, setNewStars] = useState(5);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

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

  const filteredReviews = useMemo(() => {
    let list = [...REVIEWS_DATA];
    if (starFilter !== null) {
      list = list.filter((r) => r.rating === starFilter);
    }
    if (quickFilter === "photos") {
      list = list.filter((r) => r.photos && r.photos.length > 0);
    }

    const effectiveSort = quickFilter === "highest" ? "highest" : sortOrder;
    if (effectiveSort === "highest") {
      list.sort((a, b) => b.rating - a.rating || b.helpfulCount - a.helpfulCount);
    } else if (effectiveSort === "helpful") {
      list.sort((a, b) => b.helpfulCount - a.helpfulCount);
    } else {
      list.sort((a, b) => b.isoDate.localeCompare(a.isoDate));
    }
    return list;
  }, [starFilter, quickFilter, sortOrder]);

  const visibleReviews = filteredReviews.slice(0, visibleCount);

  const handleHelpful = (id: string) => {
    if (helpfulIds[id]) return;
    setHelpfulIds((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      id="reviews"
      className="py-14 lg:py-24 bg-beige/60 border-y border-sand reveal"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium mb-2">
            Verified Reviews
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-espresso">
            Loved by 1,500+ sleepers
          </h2>
        </div>

        {/* Customer Photos Gallery */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs uppercase tracking-[0.12em] text-brown font-medium">
              Photos from customers
            </h3>
            <span className="text-xs text-brown">Tap any photo to expand</span>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {IMAGES.customerPhotos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxSrc(photo.src)}
                aria-label={photo.alt}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border border-sand bg-white-warm shrink-0 hover:border-caramel transition-colors cursor-pointer"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Two-column Summary + Review List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Summary Panel */}
          <div className="lg:col-span-4 p-6 sm:p-8 rounded-2xl bg-white-warm border border-sand shadow-[0_10px_30px_rgba(59,42,32,0.06)] space-y-6 lg:sticky lg:top-28">
            <div className="flex items-baseline gap-4">
              <span className="font-serif text-6xl font-semibold text-espresso leading-none">
                {BRAND.rating}
              </span>
              <div>
                <StarsRow rating={BRAND.rating} className="w-4 h-4" />
                <p className="text-xs text-brown mt-1.5">
                  Based on {BRAND.reviewCount} reviews
                </p>
              </div>
            </div>

            {/* Clickable Rating Breakdown Bars */}
            <div className="space-y-2">
              {RATING_BREAKDOWN.map((row) => {
                const isSelected = starFilter === row.stars;
                return (
                  <button
                    key={row.stars}
                    type="button"
                    onClick={() =>
                      setStarFilter(isSelected ? null : row.stars)
                    }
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
              <p className="text-xs text-brown flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-moss" />
                Verified Buyers · Authentic sleep feedback
              </p>
              <button
                type="button"
                onClick={() => setWriteOpen(true)}
                className="w-full min-h-[46px] rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-medium hover:bg-brown transition-colors cursor-pointer"
              >
                Write a Review
              </button>
            </div>
          </div>

          {/* Review List */}
          <div className="lg:col-span-8 space-y-5">
            {/* Filter / Sort Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
              <div className="flex flex-wrap gap-2">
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
                    className={`min-h-[38px] px-4 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      quickFilter === chip.id
                        ? "bg-espresso text-cream border-espresso"
                        : "bg-white-warm text-espresso border-sand hover:border-brown"
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <select
                aria-label="Sort reviews"
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as "recent" | "highest" | "helpful")
                }
                className="min-h-[38px] px-4 rounded-full bg-white-warm border border-sand text-xs text-espresso focus:border-caramel focus:outline-none cursor-pointer"
              >
                <option value="recent">Sort: Most Recent</option>
                <option value="highest">Sort: Highest Rated</option>
                <option value="helpful">Sort: Most Helpful</option>
              </select>
            </div>

            {/* Cards */}
            {visibleReviews.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white-warm border border-sand text-center text-sm text-brown">
                No reviews match this filter. Try clearing your star filter.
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
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-espresso">{rev.name}</span>
                              {rev.verified && (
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
                                alt={`Customer photo by ${rev.name}`}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-sand/60">
                        <span className="text-xs text-brown">Variant: {rev.variant}</span>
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
                              Reply from {rev.reply.author}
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

      {/* Customer Photo Lightbox */}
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
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-cream border border-sand p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-sand">
              <h3 className="font-serif text-2xl font-medium text-espresso">Write a Review</h3>
              <button
                type="button"
                onClick={() => setWriteOpen(false)}
                aria-label="Close review form"
                className="w-10 h-10 rounded-full hover:bg-beige flex items-center justify-center text-espresso cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setWriteOpen(false);
                setPhotoPreview(null);
                showToast("Thank you! Your review has been submitted for moderation.", "success");
              }}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-brown font-medium mb-2">
                  Your Rating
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

              <input
                required
                type="text"
                placeholder="Your name"
                className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
              />
              <input
                required
                type="text"
                placeholder="Review headline"
                className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
              />
              <textarea
                required
                rows={3}
                placeholder="Share your sleep position, height chosen, and comfort..."
                className="w-full p-4 rounded-2xl border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
              />

              <div>
                <label className="block text-xs text-brown mb-1.5">Optional photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setPhotoPreview(URL.createObjectURL(file));
                    }
                  }}
                  className="text-xs text-brown"
                />
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Upload preview"
                    className="mt-2 w-16 h-16 rounded-xl object-cover border border-sand"
                  />
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] rounded-full bg-espresso text-cream text-sm font-medium hover:bg-brown transition-colors cursor-pointer"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

