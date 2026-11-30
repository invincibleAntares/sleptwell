"use client";

import React, { useState } from "react";
import { formatINR } from "@/lib/config";
import { CheckIcon } from "@/components/Icons";

const STAGES = ["Placed", "Packed", "Shipped", "Out for delivery", "Delivered"] as const;

interface TrackResult {
  orderId: string;
  status: string;
  trackingStage: (typeof STAGES)[number];
  trackingUrl?: string | null;
  estimatedDelivery: string;
  city: string;
  state: string;
  total: number;
  items: { name: string; variant: string; quantity: number }[];
}

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/track?orderId=${encodeURIComponent(orderId)}&contact=${encodeURIComponent(
          contact
        )}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not find that order.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network hiccup—please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const activeStageIdx = result ? STAGES.indexOf(result.trackingStage) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-10">
      <header className="space-y-3 text-center">
        <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
          Order Status
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium text-espresso">
          Track your pillow
        </h1>
        <p className="text-sm text-brown">
          Enter your Order ID and the email or phone number used at checkout.
        </p>
      </header>

      <form
        onSubmit={handleTrack}
        className="p-6 sm:p-8 rounded-2xl bg-white-warm border border-sand space-y-4 shadow-[0_10px_30px_rgba(59,42,32,0.06)]"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            required
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Order ID (e.g. SW-20261130-1234)"
            aria-label="Order ID"
            className="min-h-[46px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
          />
          <input
            required
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Email or 10-digit phone"
            aria-label="Email or phone number"
            className="min-h-[46px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
          />
        </div>
        {error && <p className="text-xs text-clay">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[48px] rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.14em] font-semibold hover:bg-brown transition-colors cursor-pointer"
        >
          {loading ? "Checking..." : "Track Order"}
        </button>
      </form>

      {result && (
        <div className="p-6 sm:p-8 rounded-2xl bg-white-warm border border-sand space-y-6 shadow-[0_10px_30px_rgba(59,42,32,0.06)]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-sand">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
                Order {result.orderId}
              </p>
              <p className="text-sm text-brown mt-0.5">
                Destination: {result.city}, {result.state} · Est. {result.estimatedDelivery}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-beige border border-sand text-xs font-medium text-espresso">
              {result.status} · {formatINR(result.total)}
            </span>
          </div>

          {/* 5-step timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {STAGES.map((stage, idx) => {
              const reached = idx <= activeStageIdx;
              return (
                <div
                  key={stage}
                  className={`p-3.5 rounded-xl border text-center space-y-1.5 ${
                    reached
                      ? "bg-beige/70 border-caramel text-espresso"
                      : "bg-cream border-sand/70 text-brown/60"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full mx-auto flex items-center justify-center text-xs ${
                      reached ? "bg-espresso text-cream" : "bg-sand text-brown"
                    }`}
                  >
                    {reached ? <CheckIcon className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  <p className="text-xs font-medium">{stage}</p>
                </div>
              );
            })}
          </div>

          {result.trackingUrl && (
            <div className="pt-2 text-center">
              <a
                href={result.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] px-6 rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.12em] font-semibold items-center hover:bg-brown transition-colors"
              >
                Open Live Courier Tracking &rarr;
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

