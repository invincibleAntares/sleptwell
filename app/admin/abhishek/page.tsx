"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/config";
import type { CustomerReview } from "@/lib/reviews";
import type { OrderRecord, OrderStatus, TrackingStage } from "@/lib/server/db";

const STAGES: TrackingStage[] = ["Placed", "Packed", "Shipped", "Out for delivery", "Delivered"];

interface Summary {
  totalOrders: number;
  activeRevenueInr: number;
  pendingCodCount: number;
  paidCount: number;
  deliveredCount: number;
}

export default function AdminDashboardPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<"orders" | "reviews">("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [toast, setToast] = useState("");

  const [stageDrafts, setStageDrafts] = useState<Record<string, TrackingStage>>({});
  const [urlDrafts, setUrlDrafts] = useState<Record<string, string>>({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [reconciling, setReconciling] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadData = useCallback(async () => {
    const [ordRes, revRes] = await Promise.all([
      fetch("/api/admin/orders"),
      fetch("/api/admin/reviews"),
    ]);
    if (ordRes.ok) {
      const data = (await ordRes.json()) as { orders: OrderRecord[]; summary: Summary };
      setOrders(data.orders);
      setSummary(data.summary);
      const nextStages: Record<string, TrackingStage> = {};
      const nextUrls: Record<string, string> = {};
      for (const o of data.orders) {
        nextStages[o.orderId] = o.trackingStage;
        nextUrls[o.orderId] = o.trackingUrl ?? "";
      }
      setStageDrafts(nextStages);
      setUrlDrafts(nextUrls);
    }
    if (revRes.ok) {
      const data = (await revRes.json()) as { reviews: CustomerReview[] };
      setReviews(data.reviews);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean; email?: string } | null) => {
        if (data?.authenticated && data.email) {
          setAdminEmail(data.email);
          return loadData();
        }
      })
      .finally(() => setCheckingAuth(false));
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = (await res.json()) as { ok?: boolean; email?: string; error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Sign in failed.");
        setLoggingIn(false);
        return;
      }
      setAdminEmail(data.email || loginEmail);
      setLoginPassword("");
      await loadData();
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAdminEmail(null);
    setOrders([]);
    setReviews([]);
  };

  const handleUpdateOrder = async (
    orderId: string,
    opts?: { status?: OrderStatus; notifyCustomer?: boolean }
  ) => {
    setSavingOrderId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trackingStage: stageDrafts[orderId],
          trackingUrl: urlDrafts[orderId] ?? "",
          ...(opts?.status ? { status: opts.status } : {}),
          notifyCustomer: opts?.notifyCustomer ?? true,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; emailed?: boolean; error?: string };
      if (!res.ok) {
        flash(data.error || "Could not update order.");
      } else {
        flash(
          data.emailed
            ? `Updated ${orderId} & emailed customer.`
            : `Updated ${orderId} successfully.`
        );
        await loadData();
      }
    } finally {
      setSavingOrderId(null);
    }
  };

  const handleRefund = async (orderId: string) => {
    if (!window.confirm(`Issue a full Razorpay refund for order ${orderId}?`)) return;
    const res = await fetch("/api/admin/refund", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok) {
      flash(`Refund initiated for ${orderId}.`);
      await loadData();
    } else {
      flash(data.error || "Refund failed.");
    }
  };

  const handleReconcile = async () => {
    setReconciling(true);
    try {
      const res = await fetch("/api/payment/reconcile", { method: "POST" });
      const data = (await res.json()) as {
        checked?: number;
        reconciled?: number;
        cancelled?: number;
      };
      if (res.ok) {
        flash(
          `Reconciled ${data.reconciled ?? 0}, cancelled ${data.cancelled ?? 0} stale orders.`
        );
        await loadData();
      }
    } finally {
      setReconciling(false);
    }
  };

  const handleReviewUpdate = async (
    id: string,
    payload: { status?: "approved" | "rejected"; replyText?: string }
  ) => {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (res.ok) {
      flash("Review updated.");
      await loadData();
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      o.orderId.toLowerCase().includes(q) ||
      o.address.name.toLowerCase().includes(q) ||
      o.address.phone.includes(q) ||
      o.address.city.toLowerCase().includes(q) ||
      o.address.email.toLowerCase().includes(q)
    );
  });

  if (checkingAuth) {
    return <div className="py-24 text-center text-sm text-brown">Loading admin session...</div>;
  }

  if (!adminEmail) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 space-y-6">
        <div className="space-y-1 text-center">
          <p className="text-xs uppercase tracking-[0.14em] text-caramel font-medium">
            SleptWell Admin
          </p>
          <h1 className="font-serif text-4xl font-medium text-espresso">Store Dashboard</h1>
          <p className="text-sm text-brown">Sign in with your administrator email and password.</p>
        </div>

        <form
          onSubmit={handleLogin}
          className="p-6 sm:p-8 rounded-2xl bg-white-warm border border-sand shadow-[0_10px_30px_rgba(59,42,32,0.06)] space-y-4"
        >
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-brown mb-1.5">
              Admin Email
            </label>
            <input
              required
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-brown mb-1.5">
              Password
            </label>
            <input
              required
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full min-h-[44px] px-4 rounded-full border border-sand bg-cream text-sm text-espresso focus:border-caramel focus:outline-none"
            />
          </div>
          {loginError && <p className="text-xs text-clay">{loginError}</p>}
          <button
            type="submit"
            disabled={loggingIn}
            className="w-full min-h-[46px] rounded-full bg-espresso text-cream text-xs uppercase tracking-[0.14em] font-semibold hover:bg-brown transition-colors cursor-pointer disabled:opacity-60"
          >
            {loggingIn ? "Signing In..." : "Sign In"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-sand">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-caramel font-medium">
            SleptWell Operations
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-espresso">
            Admin Dashboard
          </h1>
          <p className="text-xs text-brown mt-1">Signed in as {adminEmail}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReconcile}
            disabled={reconciling}
            className="min-h-[40px] px-4 rounded-full border border-sand bg-white-warm text-xs font-medium text-espresso hover:border-caramel cursor-pointer disabled:opacity-60"
          >
            {reconciling ? "Reconciling..." : "Reconcile Stale Orders"}
          </button>
          <button
            type="button"
            onClick={loadData}
            className="min-h-[40px] px-4 rounded-full border border-sand bg-white-warm text-xs font-medium text-espresso hover:border-caramel cursor-pointer"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[40px] px-4 rounded-full bg-espresso text-cream text-xs font-medium hover:bg-brown cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-moss/10 border border-moss/30 text-xs font-medium text-moss">
          {toast}
        </div>
      )}

      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: "Total Orders", value: summary.totalOrders },
            { label: "Active Revenue", value: formatINR(summary.activeRevenueInr) },
            { label: "Pending COD", value: summary.pendingCodCount },
            { label: "Paid Orders", value: summary.paidCount },
            { label: "Delivered", value: summary.deliveredCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-5 rounded-2xl bg-white-warm border border-sand space-y-1"
            >
              <p className="text-[11px] uppercase tracking-[0.12em] text-brown">{stat.label}</p>
              <p className="font-serif text-3xl font-semibold text-espresso">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-sand pb-3">
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`min-h-[40px] px-5 rounded-full text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer transition-colors ${
            tab === "orders"
              ? "bg-espresso text-cream"
              : "bg-beige text-brown hover:text-espresso"
          }`}
        >
          Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("reviews")}
          className={`min-h-[40px] px-5 rounded-full text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer transition-colors ${
            tab === "reviews"
              ? "bg-espresso text-cream"
              : "bg-beige text-brown hover:text-espresso"
          }`}
        >
          Reviews ({reviews.length})
        </button>
      </div>

      {tab === "orders" ? (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Order ID, name, phone, email, or city..."
              className="flex-1 min-h-[42px] px-4 rounded-full border border-sand bg-white-warm text-sm text-espresso focus:border-caramel focus:outline-none"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter orders by status"
              className="min-h-[42px] px-4 rounded-full border border-sand bg-white-warm text-xs font-medium text-espresso focus:border-caramel focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING_COD">Pending COD</option>
              <option value="PAID">Paid</option>
              <option value="CREATED">Created (Unpaid)</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white-warm border border-sand text-center text-sm text-brown">
              No orders match this filter yet.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.orderId}
                  className="p-6 rounded-2xl bg-white-warm border border-sand shadow-[0_6px_20px_rgba(59,42,32,0.04)] space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-sand/60">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-serif text-xl font-semibold text-espresso">
                          {order.orderId}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-beige border border-sand text-[11px] font-medium text-espresso">
                          {order.status}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-cream border border-sand text-[11px] uppercase text-brown">
                          {order.paymentMethod === "cod" ? "COD" : "Online"}
                        </span>
                      </div>
                      <p className="text-xs text-brown mt-1">
                        {order.createdAt ? new Date(order.createdAt).toLocaleString("en-IN") : "—"} ·{" "}
                        {order.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
                        {order.couponCode ? ` · Coupon: ${order.couponCode}` : ""}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-serif text-2xl font-semibold text-espresso">
                        {formatINR(Math.round(order.totalPaise / 100))}
                      </p>
                      <Link
                        href={`/api/orders/${encodeURIComponent(order.orderId)}/invoice`}
                        target="_blank"
                        className="text-xs text-caramel underline hover:text-espresso"
                      >
                        View Invoice
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-sm">
                    <div className="lg:col-span-5 space-y-1 text-brown">
                      <p className="font-medium text-espresso">
                        {order.address.name} · {order.address.phone}
                      </p>
                      <p className="text-xs">{order.address.email}</p>
                      <p className="text-xs leading-relaxed">
                        {order.address.addressLine}, {order.address.city}, {order.address.state} -{" "}
                        {order.address.pincode}
                      </p>
                      {typeof order.address.lat === "number" &&
                        typeof order.address.lng === "number" && (
                          <a
                            href={`https://maps.google.com/?q=${order.address.lat},${order.address.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-xs font-medium text-moss underline pt-1"
                          >
                            Open Pinned Location ({order.address.lat.toFixed(4)},{" "}
                            {order.address.lng.toFixed(4)}) &rarr;
                          </a>
                        )}
                    </div>

                    <div className="lg:col-span-7 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-2.5">
                      <div className="flex-1 min-w-[150px]">
                        <label className="block text-[10px] uppercase tracking-[0.12em] text-brown mb-1">
                          Delivery Stage
                        </label>
                        <select
                          value={stageDrafts[order.orderId] ?? order.trackingStage}
                          onChange={(e) =>
                            setStageDrafts((prev) => ({
                              ...prev,
                              [order.orderId]: e.target.value as TrackingStage,
                            }))
                          }
                          className="w-full min-h-[40px] px-3 rounded-full border border-sand bg-cream text-xs text-espresso"
                        >
                          {STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex-[1.5] min-w-[200px]">
                        <label className="block text-[10px] uppercase tracking-[0.12em] text-brown mb-1">
                          Courier Tracking Link (Optional)
                        </label>
                        <input
                          type="url"
                          value={urlDrafts[order.orderId] ?? ""}
                          onChange={(e) =>
                            setUrlDrafts((prev) => ({
                              ...prev,
                              [order.orderId]: e.target.value,
                            }))
                          }
                          placeholder="https://shiprocket.co/tracking/..."
                          className="w-full min-h-[40px] px-3.5 rounded-full border border-sand bg-cream text-xs text-espresso"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={savingOrderId === order.orderId}
                        onClick={() => handleUpdateOrder(order.orderId)}
                        className="min-h-[40px] px-5 rounded-full bg-espresso text-cream text-xs font-medium hover:bg-brown cursor-pointer disabled:opacity-60"
                      >
                        {savingOrderId === order.orderId ? "Saving..." : "Save & Notify"}
                      </button>

                      {order.status === "PENDING_COD" && (
                        <button
                          type="button"
                          disabled={savingOrderId === order.orderId}
                          onClick={() =>
                            handleUpdateOrder(order.orderId, {
                              status: "PAID",
                              notifyCustomer: false,
                            })
                          }
                          className="min-h-[40px] px-4 rounded-full border border-moss text-moss text-xs font-medium hover:bg-moss/10 cursor-pointer"
                        >
                          Mark COD Collected
                        </button>
                      )}

                      {order.status === "PAID" &&
                        order.razorpayPaymentId &&
                        !order.razorpayPaymentId.startsWith("pay_sim_") && (
                          <button
                            type="button"
                            onClick={() => handleRefund(order.orderId)}
                            className="min-h-[40px] px-4 rounded-full border border-clay text-clay text-xs font-medium hover:bg-clay/10 cursor-pointer"
                          >
                            Refund
                          </button>
                        )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white-warm border border-sand text-center text-sm text-brown">
              No customer reviews submitted in the database yet.
            </div>
          ) : (
            reviews.map((r) => (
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
                    onClick={() => handleReviewUpdate(r.id, { status: "approved" })}
                    className="px-4 py-1.5 rounded-full bg-moss text-cream text-xs cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReviewUpdate(r.id, { status: "rejected" })}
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
                    placeholder="Write a SleptWell Care Team reply..."
                    className="flex-1 min-h-[38px] px-3.5 rounded-full border border-sand bg-cream text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleReviewUpdate(r.id, { replyText: replyDrafts[r.id] || "" })
                    }
                    className="px-4 rounded-full bg-espresso text-cream text-xs cursor-pointer"
                  >
                    Post Reply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

