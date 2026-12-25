"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { normalizeWebsite } from "@/lib/quiz";
import { ApprovalMockup } from "./ApprovalMockup";

export function Hero() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      router.push("/quiz/marketing");
      return;
    }
    const normalized = normalizeWebsite(trimmed);
    if (!normalized) {
      setError("Enter a website like yourbrand.com");
      return;
    }
    router.push(`/quiz/marketing?url=${encodeURIComponent(normalized)}`);
  }

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
      <div>
        <p className="eyebrow">Done-for-you AI marketing</p>
        <h1 className="font-display mt-4 max-w-xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          Your Whole Marketing Department. One&nbsp;Hire.
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-slate sm:text-lg">
          Paste your website—BrandOS plans, writes, and publishes your ads, socials, emails, and SEO every week. You just tap Approve.
        </p>
        <form onSubmit={onSubmit} className="mt-7 rounded-3xl border border-line bg-charcoal/80 p-2 sm:flex sm:items-center sm:gap-2">
          <label className="sr-only" htmlFor="website-url">
            Website URL
          </label>
          <input
            id="website-url"
            className="field border-0 bg-transparent shadow-none focus:shadow-none"
            placeholder="Paste your website URL..."
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              setError("");
            }}
            inputMode="url"
            autoComplete="url"
          />
          <button type="submit" className="btn-primary mt-2 inline-flex w-full shrink-0 sm:mt-0 sm:w-auto">
            Get Free Audit →
          </button>
        </form>
        {error ? <p className="mt-2 text-sm text-rose-300">{error}</p> : null}
        <p className="mt-3 text-sm text-slate">Takes about a minute. No card required.</p>
        <div className="mt-8 grid grid-cols-3 gap-3 text-sm">
          {[
            ["~10 min", "a week to approve"],
            ["4 channels", "ads, social, email, SEO"],
            ["You own it", "content and ad accounts"],
          ].map(([title, detail]) => (
            <div key={title} className="rounded-2xl border border-line bg-charcoal/60 px-3 py-3">
              <p className="font-display text-base font-semibold text-ink">{title}</p>
              <p className="mt-1 text-xs leading-4 text-slate">{detail}</p>
            </div>
          ))}
        </div>
      </div>
      <ApprovalMockup />
    </section>
  );
}
