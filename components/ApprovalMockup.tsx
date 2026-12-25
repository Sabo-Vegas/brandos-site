"use client";

import { useState } from "react";

type ItemStatus = "queued" | "approved" | "edit";

type QueueItem = {
  id: string;
  channel: string;
  title: string;
  detail: string;
  image: string;
  alt: string;
};

const ITEMS: QueueItem[] = [
  {
    id: "ad",
    channel: "Meta ad",
    title: "Weekend offer, one tap to book",
    detail: "Primary text, headline, and a 15-second cut ready for review.",
    image: "/images/chef-kitchen.jpg",
    alt: "A chef plating a dish styled for a weekend Meta ad",
  },
  {
    id: "reel",
    channel: "Instagram Reel",
    title: "Behind the work, 12 seconds",
    detail: "Hook, three shots, and a caption in your voice.",
    image: "/images/fitness-studio.jpg",
    alt: "A trainer coaching a client, styled as an Instagram Reel still",
  },
  {
    id: "email",
    channel: "Email campaign",
    title: "Thursday note to past customers",
    detail: "Subject line, preview text, and a short body with one CTA.",
    image: "/images/spa-massage.jpg",
    alt: "A spa treatment used as an email campaign header",
  },
];

export function ApprovalMockup() {
  const [status, setStatus] = useState<Record<string, ItemStatus>>({
    ad: "queued",
    reel: "queued",
    email: "queued",
  });

  const approvedCount = Object.values(status).filter((value) => value === "approved").length;

  return (
    <div className="relative mx-auto w-full max-w-[360px] overflow-x-clip">
      <div className="pointer-events-none absolute inset-x-3 -inset-y-4 rounded-[40px] bg-amber/20 blur-2xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-[32px] border border-line bg-surface shadow-[0_24px_50px_rgba(80,48,24,0.12)]">
        <div className="flex items-center justify-between px-5 pb-2 pt-4 text-[11px] text-slate">
          <span>9:41</span>
          <span className="h-4 w-20 rounded-full bg-warm" />
          <span>LTE</span>
        </div>
        <div className="px-4 pb-5">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="eyebrow">Approval queue</p>
              <h2 className="font-display text-xl font-semibold">This week</h2>
            </div>
            <p className="text-xs text-slate">{approvedCount}/3 approved</p>
          </div>
          <div className="space-y-3">
            {ITEMS.map((item) => {
              const state = status[item.id];
              return (
                <article key={item.id} className="overflow-hidden rounded-2xl border border-line bg-warm">
                  <img src={item.image} alt={item.alt} className="photo h-24" />
                  <div className="p-3.5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-coral/10 px-2 py-0.5 text-[11px] font-semibold text-coral">
                        {item.channel}
                      </span>
                      <span className="text-[11px] text-slate">
                        {state === "approved" ? "Approved" : state === "edit" ? "Edit requested" : "Needs you"}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-slate">{item.detail}</p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        className={`min-h-11 rounded-xl text-sm font-semibold ${
                          state === "approved" ? "bg-emerald text-white" : "bg-emerald/15 text-emerald"
                        }`}
                        onClick={() =>
                          setStatus((current) => ({
                            ...current,
                            [item.id]: current[item.id] === "approved" ? "queued" : "approved",
                          }))
                        }
                      >
                        {state === "approved" ? "Approved ✓" : "Approve ✓"}
                      </button>
                      <button
                        type="button"
                        className={`min-h-11 rounded-xl text-sm font-semibold ${
                          state === "edit" ? "bg-coral/10 text-coral" : "border border-line bg-surface text-slate"
                        }`}
                        onClick={() =>
                          setStatus((current) => ({
                            ...current,
                            [item.id]: current[item.id] === "edit" ? "queued" : "edit",
                          }))
                        }
                      >
                        {state === "edit" ? "Edit noted" : "Edit"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="mt-4 text-center text-[11px] leading-4 text-slate">
            Sample queue. Nothing publishes until you approve it.
          </p>
        </div>
      </div>
    </div>
  );
}
