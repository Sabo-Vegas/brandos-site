"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { BOOKING_URL } from "@/lib/leads";
import {
  detectedFromReport,
  gradeWebsite,
  publicScanError,
  submitGraderLead,
  unlockStorageKey,
  type GradeCategory,
  type GradeReport,
} from "@/lib/grader";
import { normalizeWebsite } from "@/lib/quiz";

const SCAN_STEPS = [
  "Connecting to the live site",
  "Reading titles, headings, and schema",
  "Sampling links and images",
  "Measuring speed and mobile readiness",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+()\d\s.-]{7,24}$/;

const LOCKED_ISSUE_TEASERS = [
  "Search snippet and heading signals",
  "Mobile speed and layout checks",
  "Broken links and missing image text",
  "Call, form, and tracking gaps",
];

const LOCKED_PLAN_TEASERS = [
  "Fix the highest-impact Google visibility issue first",
  "Repair the lead-capture gaps next",
  "Tighten speed, links, and tracking after that",
];

function scoreTone(score: number | null): string {
  if (score == null) return "text-slate";
  if (score >= 80) return "text-emerald";
  if (score >= 60) return "text-amber";
  return "text-coral";
}

function gradeTone(grade: string): string {
  if (grade === "A" || grade === "B") return "bg-emerald/15 text-emerald";
  if (grade === "C") return "bg-amber/20 text-[#9a6700]";
  return "bg-coral/15 text-coral";
}

function isValidName(value: string): boolean {
  return value.trim().length >= 2;
}

function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

function isValidPhone(value: string): boolean {
  return PHONE_PATTERN.test(value.trim());
}

function failedIssueCount(report: GradeReport): number {
  const fromChecks = report.checks.filter((check) => !check.passed).length;
  return fromChecks || report.topIssues.length;
}

function hookBannerCopy(count: number): string {
  if (count <= 0) {
    return "Your scan looks strong — unlock the full checklist to confirm every check";
  }
  if (count === 1) {
    return "We found 1 issue hurting your Google visibility & leads";
  }
  return `We found ${count} issues hurting your Google visibility & leads`;
}

function CategoryCard({ category }: { category: GradeCategory }) {
  return (
    <article className="card rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-lg font-semibold">{category.label}</h3>
        <p className={`font-display text-2xl font-semibold ${scoreTone(category.score)}`}>
          {category.score == null ? "—" : category.score}
        </p>
      </div>
      <p className="mt-2 text-sm leading-6 text-slate">{category.summary}</p>
    </article>
  );
}

function LockedReportPreview() {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-line bg-surface">
      <div className="locked-preview space-y-5 p-5 sm:p-6" aria-hidden="true">
        <section>
          <h2 className="font-display text-2xl font-semibold">Top issues to fix first</h2>
          <ol className="mt-4 space-y-3">
            {LOCKED_ISSUE_TEASERS.map((title, index) => (
              <li key={title} className="rounded-2xl border border-line bg-warm px-4 py-3">
                <p className="text-sm font-semibold text-coral">
                  {index + 1}. {title}
                </p>
                <p className="mt-1 text-sm leading-6 text-slate">
                  Specific findings, page evidence, and the recommended fix stay locked until you unlock this scan.
                </p>
              </li>
            ))}
          </ol>
        </section>
        <section>
          <h2 className="font-display text-2xl font-semibold">Full Fix-It Action Plan</h2>
          <ul className="mt-4 space-y-3">
            {LOCKED_PLAN_TEASERS.map((title) => (
              <li key={title} className="rounded-2xl border border-line px-4 py-3">
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-sm leading-6 text-slate">Prioritized steps from this live scan.</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="absolute inset-0 grid place-items-center bg-warm/35 px-4">
        <p className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink shadow-[0_12px_28px_rgba(80,48,24,0.12)]">
          Specific issues and the Full Fix-It Action Plan are locked
        </p>
      </div>
    </div>
  );
}

export function WebsiteGrader() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [report, setReport] = useState<GradeReport | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [honey, setHoney] = useState("");
  const [leadError, setLeadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const unlockedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!report) return;
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [report]);

  useEffect(() => {
    if (!unlocked) return;
    unlockedRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [unlocked]);

  const categoryList = useMemo(() => {
    if (!report) return [];
    return [report.categories.speed, report.categories.seo, report.categories.links, report.categories.conversion];
  }, [report]);

  const detected = report ? detectedFromReport(report) : null;
  const issueCount = report ? failedIssueCount(report) : 0;

  function resetScanState() {
    setError("");
    setLeadError("");
    setReport(null);
    setUnlocked(false);
  }

  async function onScan(event: FormEvent) {
    event.preventDefault();
    const normalized = normalizeWebsite(url);
    if (!normalized) {
      setError("Enter a website like yourbrand.com");
      return;
    }

    resetScanState();
    setScanning(true);
    setScanStep(0);
    const timers = [
      window.setTimeout(() => setScanStep(1), 900),
      window.setTimeout(() => setScanStep(2), 2200),
      window.setTimeout(() => setScanStep(3), 3800),
    ];

    const result = await gradeWebsite({
      url: normalized,
    });
    timers.forEach((timer) => window.clearTimeout(timer));
    setScanning(false);

    if (!result.ok) {
      setError(publicScanError(result.error));
      return;
    }

    setReport(result);
    try {
      setUnlocked(sessionStorage.getItem(unlockStorageKey(result.finalUrl || result.url)) === "1");
    } catch {
      setUnlocked(false);
    }
  }

  async function onUnlock(event: FormEvent) {
    event.preventDefault();
    if (!report) return;
    if (honey.trim()) {
      setLeadError("We could not send your details. Please try again.");
      return;
    }
    if (!isValidName(name)) {
      setLeadError("Enter your name.");
      return;
    }
    if (!isValidPhone(phone)) {
      setLeadError("Enter a valid phone number.");
      return;
    }
    if (!isValidEmail(email)) {
      setLeadError("Enter a valid email.");
      return;
    }

    setSubmitting(true);
    setLeadError("");
    const detectedLead = detectedFromReport(report);
    const delivery = await submitGraderLead({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      website: report.finalUrl || report.url,
      keyword: detectedLead.inferredKeyword || report.keyword,
      detectedCity: detectedLead.city,
      detectedService: detectedLead.service,
      grade: report.letterGrade,
      score: report.overallScore,
      topIssues: report.topIssues.map((issue) => issue.title),
    });
    setSubmitting(false);

    if (!delivery.ok) {
      setLeadError(delivery.error);
      return;
    }

    setUnlocked(true);
    try {
      sessionStorage.setItem(unlockStorageKey(report.finalUrl || report.url), "1");
    } catch {
      // Private browsing can block storage. The checklist still unlocks in memory.
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="eyebrow">Free Website Grader</p>
      <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
        See how your website looks to Google — and to paying customers.
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-slate sm:text-lg">
        Paste a URL for a live scan of speed, SEO, broken links, and conversion tracking. We detect the city and main service Google can see on your homepage. Get your letter grade first, then unlock the specific issues and Fix-It Action Plan.
      </p>

      <form onSubmit={onScan} className="card mt-8 rounded-[28px] p-5 sm:p-6" noValidate>
        <p className="text-sm font-semibold text-coral">Step 1 of 2 · Free URL scan</p>
        <div className="mt-4">
          <label>
            <span className="mb-2 block text-sm font-semibold">Website URL</span>
            <input
              className="field"
              name="url"
              placeholder="https://yourbrand.com"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setError("");
              }}
              inputMode="url"
              autoComplete="url"
              required
            />
          </label>
        </div>
        <button type="submit" className="btn-primary mt-5 inline-flex w-full sm:w-auto" disabled={scanning}>
          {scanning ? "Scanning live…" : "Grade My Website"}
        </button>
        <p className="mt-3 text-sm text-slate">Live scan · Letter grade in seconds · No name, phone, or email yet</p>
        {error ? <p className="mt-3 text-sm text-coral">{error}</p> : null}
      </form>

      {scanning ? (
        <section className="card mt-6 rounded-[28px] p-6 text-center">
          <div className="relative mx-auto grid h-20 w-20 place-items-center">
            <span className="pulse-ring absolute inset-0 rounded-full border border-coral/50" />
            <span className="h-12 w-12 rounded-full bg-amber/30 ring-1 ring-coral/40" />
          </div>
          <h2 className="font-display mt-5 text-2xl font-semibold">Scanning your live website…</h2>
          <p className="mt-2 text-slate">{SCAN_STEPS[scanStep]}</p>
        </section>
      ) : null}

      {report ? (
        <div ref={resultsRef} className="mt-8 space-y-6 scroll-mt-24">
          <section className="celebrate overflow-hidden rounded-[32px] border border-line bg-surface shadow-[0_18px_40px_rgba(80,48,24,0.08)]">
            <div className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
              <div className={`grid h-28 w-28 place-items-center rounded-[28px] ${gradeTone(report.letterGrade)}`}>
                <span className="font-display text-6xl font-semibold">{report.letterGrade}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-coral">Live grade for {report.finalUrl}</p>
                <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight">
                  {report.overallScore}/100 overall
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate">
                  {report.source === "pagespeed"
                    ? "This scan used live Google PageSpeed Insights data while the full BrandOS scanner was waking up."
                    : "This scan fetched the live page, sampled real links, and checked SEO, conversion, and tracking signals."}
                </p>
                {report.loadTimeMs != null ? (
                  <p className="mt-2 text-sm text-slate">Measured load / interactivity: {report.loadTimeMs} ms</p>
                ) : null}
              </div>
            </div>
            {detected ? (
              <div className="border-t border-line px-6 py-5 sm:px-8">
                <p className="text-sm font-semibold text-coral">What Google currently sees on your homepage</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-warm px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate">Detected Location / City</p>
                    <p className={`mt-1 font-display text-xl font-semibold ${detected.cityDetected ? "text-ink" : "text-coral"}`}>
                      {detected.city}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-line bg-warm px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate">
                      Detected Main Service / Keyword
                    </p>
                    <p className={`mt-1 font-display text-xl font-semibold ${detected.serviceDetected ? "text-ink" : "text-coral"}`}>
                      {detected.service}
                    </p>
                  </div>
                </div>
                {detected.notes.length ? (
                  <ul className="mt-3 space-y-1">
                    {detected.notes.map((note) => (
                      <li key={note} className="text-sm leading-6 text-slate">
                        {note}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm leading-6 text-slate">
                    City and main service both appear in the homepage title or H1.
                  </p>
                )}
              </div>
            ) : null}
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            {categoryList.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </section>

          <section className="rounded-[28px] border border-coral/25 bg-[#fff1ea] px-5 py-5 sm:px-6">
            <p className="eyebrow">Scan complete</p>
            <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {hookBannerCopy(issueCount)}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
              Your letter grade and category scores are ready. Unlock the specific findings and the prioritized Fix-It Action Plan below.
            </p>
          </section>

          {!unlocked ? (
            <>
              <section className="card rounded-[28px] p-5 sm:p-6">
                <p className="eyebrow">Step 2 of 2 · Unlock your report</p>
                <h2 className="font-display mt-2 text-2xl font-semibold">See the issues costing you leads</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
                  Enter your name, phone, and email to unlock every specific issue from this scan and the Full Fix-It Action Plan.
                </p>
                <form onSubmit={onUnlock} className="mt-5 grid gap-3 md:grid-cols-3" noValidate>
                  <label>
                    <span className="mb-2 block text-sm font-semibold">Name</span>
                    <input
                      className="field"
                      name="name"
                      placeholder="Your name"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value);
                        setLeadError("");
                      }}
                      autoComplete="name"
                      required
                    />
                  </label>
                  <label>
                    <span className="mb-2 block text-sm font-semibold">Phone</span>
                    <input
                      className="field"
                      name="phone"
                      placeholder="(702) 555-0123"
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        setLeadError("");
                      }}
                      inputMode="tel"
                      autoComplete="tel"
                      required
                    />
                  </label>
                  <label>
                    <span className="mb-2 block text-sm font-semibold">Email</span>
                    <input
                      className="field"
                      name="email"
                      placeholder="you@yourbrand.com"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setLeadError("");
                      }}
                      autoComplete="email"
                      required
                    />
                  </label>
                  <input
                    className="hidden"
                    name="company"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honey}
                    onChange={(event) => setHoney(event.target.value)}
                    aria-hidden="true"
                  />
                  <button type="submit" className="btn-primary inline-flex md:col-span-3" disabled={submitting}>
                    {submitting ? "Unlocking…" : "Unlock my Full Fix-It Action Plan"}
                  </button>
                </form>
                {leadError ? <p className="mt-3 text-sm text-coral">{leadError}</p> : null}
              </section>
              <LockedReportPreview />
            </>
          ) : (
            <section ref={unlockedRef} className="space-y-5 scroll-mt-24">
              <div className="card rounded-[28px] p-5 sm:p-6">
                <h2 className="font-display text-2xl font-semibold">Top issues to fix first</h2>
                {report.topIssues.length ? (
                  <ol className="mt-4 space-y-3">
                    {report.topIssues.map((issue, index) => (
                      <li key={issue.id} className="rounded-2xl border border-line bg-warm px-4 py-3">
                        <p className="text-sm font-semibold text-coral">
                          {index + 1}. {issue.title}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-slate">{issue.detail}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-3 text-sm text-slate">
                    No major issues jumped out in this live scan. Keep the site fast and tracked.
                  </p>
                )}
              </div>
              <div className="card rounded-[28px] p-5 sm:p-6">
                <h2 className="font-display text-2xl font-semibold">Full Fix-It Action Plan</h2>
                <p className="mt-2 text-sm text-slate">Prioritized from this live scan. Start at the top.</p>
                <ul className="mt-4 space-y-3">
                  {report.fixChecklist.map((item) => (
                    <li key={item.id} className="rounded-2xl border border-line px-4 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold">{item.title}</p>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            item.passed ? "bg-emerald/15 text-emerald" : "bg-coral/15 text-coral"
                          }`}
                        >
                          {item.passed ? "Passed" : "Fix this"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-6 text-slate">{item.detail}</p>
                      {!item.passed ? <p className="mt-2 text-sm font-medium text-ink">{item.fix}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex w-full justify-center text-center sm:w-auto"
              >
                Have BrandOS Fix This For You — Book a Free 15-Min Call
              </a>
            </section>
          )}
        </div>
      ) : null}
    </div>
  );
}
