"use client";

import { FormEvent, RefObject, useEffect, useMemo, useRef, useState } from "react";
import { BOOKING_URL } from "@/lib/leads";
import { EMAIL_ERROR, PHONE_ERROR, isValidName, validateEmailFormat, validatePhone } from "@/lib/contact";
import {
  detectedFromReport,
  emailedStorageKey,
  gradeWebsite,
  publicScanError,
  submitGraderLead,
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

function failedIssueCount(report: GradeReport): number {
  const fromChecks = report.checks.filter((check) => !check.passed).length;
  return fromChecks || report.topIssues.length;
}

function hookBannerCopy(count: number): string {
  if (count <= 0) {
    return "Your scan looks strong — get the full checklist emailed so you can confirm every check";
  }
  if (count === 1) {
    return "We found 1 issue hurting your Google visibility & leads";
  }
  return `We found ${count} issues hurting your Google visibility & leads`;
}

function reportDomain(report: GradeReport): string {
  try {
    return new URL(report.finalUrl || report.url).hostname.replace(/^www\./, "");
  } catch {
    return report.finalUrl || report.url;
  }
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

function CongratulationsIcon() {
  return (
    <div className="relative mx-auto grid h-24 w-24 place-items-center" aria-hidden="true">
      <span className="absolute inset-0 rounded-full bg-amber/25" />
      <span className="absolute inset-2 rounded-full bg-coral/10" />
      <svg className="absolute -right-1 top-1 h-5 w-5 text-amber" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1.6 13.7 8l6.4 1.7-6.4 1.7L12 17.8l-1.7-6.4L3.9 9.7 10.3 8 12 1.6Z" />
      </svg>
      <svg className="absolute -left-0.5 bottom-2 h-4 w-4 text-coral" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1.6 13.7 8l6.4 1.7-6.4 1.7L12 17.8l-1.7-6.4L3.9 9.7 10.3 8 12 1.6Z" />
      </svg>
      <span className="relative grid h-14 w-14 place-items-center rounded-full bg-coral text-white shadow-[0_12px_28px_rgba(255,90,31,0.28)]">
        <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M5 12.5 9.2 17 19 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

function CongratulationsCard({
  domain,
  email,
  onScanAnother,
  confirmationRef,
}: {
  domain: string;
  email: string;
  onScanAnother: () => void;
  confirmationRef: RefObject<HTMLElement | null>;
}) {
  return (
    <section
      ref={(node) => {
        confirmationRef.current = node;
      }}
      className="celebrate overflow-hidden rounded-[32px] border border-coral/20 bg-surface shadow-[0_18px_40px_rgba(80,48,24,0.08)] scroll-mt-24"
      aria-live="polite"
    >
      <div className="bg-[#fff1ea] px-5 py-8 text-center sm:px-8">
        <CongratulationsIcon />
        <p className="eyebrow mt-5">Report on the way</p>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Congratulations!</h2>
        <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate">
          Your Full Fix-It Action Plan for <span className="font-semibold text-ink">{domain}</span> is on its way to{" "}
          <span className="font-semibold text-ink">{email}</span>.
        </p>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate">
          If you don&apos;t see it within a minute, check Spam or Promotions.
        </p>
      </div>
      <div className="flex flex-col gap-3 px-5 py-6 sm:flex-row sm:justify-center sm:px-8">
        <a
          href={BOOKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary inline-flex w-full justify-center text-center sm:w-auto"
        >
          Book a free 15-minute strategy call
        </a>
        <button type="button" onClick={onScanAnother} className="btn-ghost inline-flex w-full sm:w-auto">
          Scan another website
        </button>
      </div>
    </section>
  );
}

export function WebsiteGrader() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [report, setReport] = useState<GradeReport | null>(null);
  const [emailed, setEmailed] = useState(false);
  const [emailedTo, setEmailedTo] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [honey, setHoney] = useState("");
  const [leadError, setLeadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const confirmationRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!report) return;
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [report]);

  useEffect(() => {
    if (!emailed) return;
    confirmationRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [emailed]);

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
    setEmailed(false);
    setEmailedTo("");
  }

  function onScanAnother() {
    const previousUrl = report ? report.finalUrl || report.url : "";
    resetScanState();
    setUrl("");
    setName("");
    setPhone("");
    setEmail("");
    setHoney("");
    try {
      if (previousUrl) sessionStorage.removeItem(emailedStorageKey(previousUrl));
    } catch {
      // Private browsing can block storage. The form still resets in memory.
    }
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
      const stored = sessionStorage.getItem(emailedStorageKey(result.finalUrl || result.url));
      if (stored) {
        setEmailed(true);
        setEmailedTo(stored);
      }
    } catch {
      setEmailed(false);
    }
  }

  async function onEmailReport(event: FormEvent) {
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
    const phoneCheck = validatePhone(phone);
    if (!phoneCheck.ok) {
      setLeadError(phoneCheck.error || PHONE_ERROR);
      return;
    }
    const emailCheck = validateEmailFormat(email);
    if (!emailCheck.ok) {
      setLeadError(emailCheck.error || EMAIL_ERROR);
      return;
    }

    setSubmitting(true);
    setLeadError("");
    const delivery = await submitGraderLead({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      report,
    });
    setSubmitting(false);

    if (!delivery.ok) {
      setLeadError(delivery.error);
      return;
    }

    const deliveredTo = email.trim();
    setEmailed(true);
    setEmailedTo(deliveredTo);
    try {
      sessionStorage.setItem(emailedStorageKey(report.finalUrl || report.url), deliveredTo);
    } catch {
      // Private browsing can block storage. The confirmation still shows in memory.
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="eyebrow">Free Website Grader</p>
      <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
        See how your website looks to Google — and to paying customers.
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-slate sm:text-lg">
        Paste a URL for a live scan of speed, SEO, broken links, and conversion tracking. We detect the city and main service Google can see on your homepage. Get your letter grade first, then we email the specific issues and Fix-It Action Plan.
      </p>

      <form ref={formRef} onSubmit={onScan} className="card mt-8 rounded-[28px] p-5 sm:p-6 scroll-mt-24" noValidate>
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

          {!emailed ? (
            <>
              <section className="rounded-[28px] border border-coral/25 bg-[#fff1ea] px-5 py-5 sm:px-6">
                <p className="eyebrow">Scan complete</p>
                <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {hookBannerCopy(issueCount)}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
                  Your letter grade and category scores are ready. Enter a real email and we will send the specific findings and the prioritized Fix-It Action Plan to your inbox.
                </p>
              </section>
              <section className="card rounded-[28px] p-5 sm:p-6">
                <p className="eyebrow">Step 2 of 2 · Email your report</p>
                <h2 className="font-display mt-2 text-2xl font-semibold">Get the issues costing you leads</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
                  Enter your name, phone, and a real email. We will send your Full Fix-It Action Plan straight to your inbox.
                </p>
                <form onSubmit={onEmailReport} className="mt-5 grid gap-3 md:grid-cols-3" noValidate>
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
                      placeholder="(702) 908-3454"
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
                    {submitting ? "Sending your report…" : "Email Me My Full Fix-It Action Plan"}
                  </button>
                </form>
                <p className="mt-3 text-sm leading-6 text-slate">
                  We email the full report, including every specific issue and the prioritized Fix-It Action Plan. Use an inbox you can open.
                </p>
                {leadError ? <p className="mt-3 text-sm text-coral">{leadError}</p> : null}
              </section>
            </>
          ) : (
            <CongratulationsCard
              domain={reportDomain(report)}
              email={emailedTo}
              onScanAnother={onScanAnother}
              confirmationRef={confirmationRef}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
