"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { normalizeWebsite } from "@/lib/quiz";
import { ApprovalMockup } from "./ApprovalMockup";
import { FluidMesh } from "./FluidMesh";
import { WorkflowCards } from "./WorkflowCards";

export function Hero() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      router.push("/quiz/marketing/");
      return;
    }
    const normalized = normalizeWebsite(trimmed);
    if (!normalized) {
      setError("Enter a website like yourbrand.com");
      return;
    }
    router.push(`/quiz/marketing/?url=${encodeURIComponent(normalized)}`);
  }

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <FluidMesh />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050706]/88 via-[#050706]/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050706] to-transparent" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:pt-16">
          <div>
            <p className="eyebrow">Las Vegas AI marketing agency</p>
            <h1 className="font-display mt-4 max-w-xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Your Whole Marketing Department. One&nbsp;Hire.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate sm:text-lg">
              BrandOS is an AI marketing agency for Las Vegas local businesses. Paste your website. We plan, write, and publish your ads, socials, emails, and SEO every week. You just tap Approve.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/grader/" className="btn-primary inline-flex">
                Grade Your Website Free
              </Link>
              <Link href="/#pricing" className="btn-ghost inline-flex">
                See Founding Pricing
              </Link>
            </div>
            <form onSubmit={onSubmit} className="glass-panel mt-6 rounded-3xl p-2">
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
              <button type="submit" className="btn-primary mt-2 inline-flex w-full">
                See Your Custom 30-Day Growth Plan Free →
              </button>
            </form>
            {error ? <p className="mt-2 text-sm text-coral">{error}</p> : null}
            <p className="mt-3 text-sm text-slate">Takes 60 seconds · No credit card · Built around your business</p>
            <div className="mt-8 grid grid-cols-3 gap-3 text-sm">
              {[
                ["~10 min", "a week to approve"],
                ["4 channels", "ads, social, email, SEO"],
                ["You own it", "content and ad accounts"],
              ].map(([title, detail]) => (
                <div key={title} className="glass-panel rounded-2xl px-3 py-3">
                  <p className="font-display text-base font-semibold text-ink">{title}</p>
                  <p className="mt-1 text-xs leading-4 text-slate">{detail}</p>
                </div>
              ))}
            </div>
          </div>

          <WorkflowCards />
        </div>
      </section>
    </>
  );
}

export function HeroProof() {
  return (
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-4 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="overflow-hidden rounded-[28px] border border-line bg-surface">
            <video
              className="aspect-video w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster="/media/brandos-showcase-poster.jpg"
              preload="metadata"
              width={1280}
              height={720}
              aria-label="BrandOS showcase of ads, Reels, and weekly approvals"
            >
              <source src="/media/brandos-showcase.mp4" type="video/mp4" />
              <track
                src="/media/brandos-showcase.vtt"
                kind="captions"
                srcLang="en"
                label="English"
              />
              Your browser does not support the showcase video.
            </video>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              ["/images/founder-shop.jpg", "A shop owner smiling with a customer at checkout"],
              ["/images/cafe-owner-smile.jpg", "A salon receptionist smiling at a client paying at the front desk"],
              ["/images/team-collab.jpg", "A small team laughing while reviewing work on laptops"],
            ].map(([src, alt]) => (
              <div key={src} className="overflow-hidden rounded-2xl border border-line">
                <img src={src} alt={alt} className="photo h-24 sm:h-28" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="overflow-hidden rounded-[28px] border border-line">
            <img
              src="/images/founder-smile.jpg"
              alt="A smiling founder in a bright office"
              className="photo h-72 sm:h-80"
            />
          </div>
          <div>
            <p className="eyebrow">Approve from your phone</p>
            <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight">
              The week lands ready. You tap yes.
            </h2>
            <p className="mt-3 max-w-xl text-slate">
              Sample queue below. Nothing publishes until you approve it. Try tapping Approve.
            </p>
            <div className="mt-6">
              <ApprovalMockup />
            </div>
          </div>
        </div>
      </section>
  );
}
