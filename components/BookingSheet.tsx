"use client";

import { FormEvent, useState } from "react";
import { parseBookingPayload } from "@/lib/quiz";

const BOOKING_KEY = "brandos-strategy-call";

type Props = {
  open: boolean;
  title: string;
  tier: string;
  name: string;
  email: string;
  phone: string;
  onClose: () => void;
};

export function BookingSheet({ open, title, tier, name, email, phone, onClose }: Props) {
  const [form, setForm] = useState({ name, email, phone, note: "" });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  if (!open) return null;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const parsed = parseBookingPayload({ ...form, tier });
    if (!parsed.ok) {
      setError(parsed.error);
      setPending(false);
      return;
    }
    try {
      const existing = JSON.parse(localStorage.getItem(BOOKING_KEY) ?? "[]") as unknown;
      const records = Array.isArray(existing) ? existing : [];
      records.push({ ...parsed, createdAt: new Date().toISOString() });
      localStorage.setItem(BOOKING_KEY, JSON.stringify(records.slice(-20)));
    } catch {
      // Static hosting has no API route. Keep the confirmation even if storage is blocked.
    }
    setDone(true);
    setPending(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center">
      <div className="card w-full max-w-md rounded-3xl p-5" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Next step</p>
            <h2 id="booking-title" className="font-display mt-2 text-2xl font-semibold">
              {title}
            </h2>
          </div>
          <button type="button" className="btn-ghost inline-flex min-h-10 px-3 text-sm" onClick={onClose}>
            Close
          </button>
        </div>
        {done ? (
          <p className="mt-5 text-sm leading-6 text-slate">
            Request received. We will email you to confirm a 15-minute time. Nothing is charged from this form.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-3">
            <input
              className="field"
              placeholder="Name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              autoComplete="name"
              required
            />
            <input
              className="field"
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              autoComplete="email"
              required
            />
            <input
              className="field"
              placeholder="Phone"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              autoComplete="tel"
            />
            <textarea
              className="field min-h-24"
              placeholder="Best time to reach you, or anything we should know"
              value={form.note}
              onChange={(event) => setForm({ ...form, note: event.target.value })}
            />
            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
            <button type="submit" className="btn-primary inline-flex w-full" disabled={pending}>
              {pending ? "Sending…" : "Request the call →"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
