"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BUSINESS_INFO } from "@/lib/config";
import { CheckIcon } from "@/components/Icons";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [orderId, setOrderId] = useState("");
  const [topic, setTopic] = useState("Product question");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Oops, that email doesn't look right. Mind checking it?");
      return;
    }
    if (message.trim().length < 8) {
      setError("Please add a quick note so we know how to help.");
      return;
    }
    setError("");
    setSent(true);
  };

  if (sent) {
    return (
      <div className="p-8 rounded-2xl bg-white-warm border border-sand text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-moss/15 text-moss flex items-center justify-center mx-auto">
          <CheckIcon className="w-6 h-6" />
        </div>
        <h2 className="font-serif text-3xl text-espresso">Message received</h2>
        <p className="text-sm text-brown max-w-md mx-auto">
          Thanks, {name}. We usually reply within one business day ({BUSINESS_INFO.businessHours}).
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setMessage("");
          }}
          className="min-h-[44px] px-6 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.12em] font-medium hover:bg-beige cursor-pointer"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 sm:p-8 rounded-2xl bg-white-warm border border-sand space-y-4 shadow-[0_10px_30px_rgba(59,42,32,0.06)]"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-[0.1em] text-brown mb-1.5">
            Name *
          </label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-[0.1em] text-brown mb-1.5">
            Email *
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-[0.1em] text-brown mb-1.5">
            Phone (optional)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile"
            className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-[0.1em] text-brown mb-1.5">
            Order Number (optional)
          </label>
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="e.g. SW-10421"
            className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-[0.1em] text-brown mb-1.5">
          Topic
        </label>
        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
        >
          <option>Product question</option>
          <option>Order &amp; shipping update</option>
          <option>30-night trial &amp; returns</option>
          <option>Payment or refund</option>
          <option>Something else</option>
        </select>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-[0.1em] text-brown mb-1.5">
          Message *
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us how we can help..."
          className="w-full p-4 rounded-2xl border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
        />
      </div>

      {error && <p className="text-xs text-clay">{error}</p>}

      <button
        type="submit"
        className="w-full min-h-[48px] rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.14em] font-semibold hover:bg-brown transition-colors cursor-pointer"
      >
        Send Message
      </button>

      <p className="text-xs text-brown text-center pt-1">
        Looking for a quick answer?{" "}
        <Link href="/faq" className="underline text-espresso hover:text-caramel">
          Check our FAQ
        </Link>
      </p>
    </form>
  );
}

