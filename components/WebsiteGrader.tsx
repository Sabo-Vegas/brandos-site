"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { BOOKING_URL } from "@/lib/leads";
import {
  gradeWebsite,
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+()\d\s.-]{7,24}$/;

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

export function WebsiteGrader() {
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [keyword, setKeyword] = useState("");
  const [honey, setHoney] = useState("");
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [report, setReport] = useState<GradeReport | null>(null);
  const [leadError, setLeadError] = useState("");
  const [submittingLead, setSubmittingLead] = useState(false);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!report) return;
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [report]);

  const categoryList = useMemo(() => {
    if (!report) return [];
    return [report.categories.speed, report.categories.seo, report.categories.links, report.categories.conversion];
  }, [report]);

  const canScan =
    Boolean(normalizeWebsite(url)) && isValidName(name) && isValidPhone(phone) && isValidEmail(email) && !scanning;

  function validateForm(): string {
    if (!normalizeWebsite(url)) return "Enter a website like yourbrand.com";
    if (!isValidName(name)) return "Enter your name.";
    if (!isValidPhone(phone)) return "Enter a valid phone number.";
    if (!isValidEmail(email)) return "Enter a valid email.";
    return "";
  }

  async function sendLead(nextReport: GradeReport) {
    if (honey.trim()) {
      setLeadError("We could not send your details. Please try again.");
      return;
    }

    setSubmittingLead(true);
    setLeadError("");
    const delivery = await submitGraderLead({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      website: nextReport.finalUrl || nextReport.url,
      businessName: nextReport.businessName,
      keyword: keyword.trim() || nextReport.keyword,
      grade: nextReport.letterGrade,
      score: nextReport.overallScore,
      topIssues: nextReport.topIssues.map((issue) => issue.title),
    });
    setSubmittingLead(false);

    if (!delivery.ok) {
      setLeadError(delivery.error);
    }
  }

  async function onScan(event: FormEvent) {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const normalized = normalizeWebsite(url);
    setError("");
    setLeadError("");
    setReport(null);
    setScanning(true);
    setScanStep(0);
    const timers = [
      window.setTimeout(() => setScanStep(1), 900),
      window.setTimeout(() => setScanStep(2), 2200),
      window.setTimeout(() => setScanStep(3), 3800),
    ];

    const result = await gradeWebsite({
      url: normalized,
      keyword,
    });
    timers.forEach((timer) => window.clearTimeout(timer));
    setScanning(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setReport(result);
    void sendLead(result);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="eyebrow">Free Website Grader</p>
      <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
        See how your website looks to Google — and to paying customers.
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-slate sm:text-lg">
        Enter your details and paste a URL for a live scan of speed, SEO, broken links, and conversion tracking. You get the full letter grade, category breakdown, and Fix-It Action Plan right away.
      </p>

      <form onSubmit={onScan} className="card mt-8 rounded-[28px] p-5 sm:p-6" noValidate>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="md:col-span-2">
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
          <label>
            <span className="mb-2 block text-sm font-semibold">Name</span>
            <input
              className="field"
              name="name"
              placeholder="Your name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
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
                setError("");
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
                setError("");
              }}
              autoComplete="email"
              required
            />
          </label>
          <label>
            <span className="mb-2 block text-sm font-semibold">Target Keyword / City (optional)</span>
            <input
              className="field"
              name="keyword"
              placeholder='e.g. "Las Vegas party bus"'
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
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
        </div>
        <button type="submit" className="btn-primary mt-5 inline-flex w-full sm:w-auto" disabled={!canScan}>
          {scanning ? "Scanning live…" : "Grade my website free →"}
        </button>
        <p className="mt-3 text-sm text-slate">
          Live scan · Full report instantly · Name, phone, and email required
        </p>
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
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            {categoryList.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </section>

          <section className="card rounded-[28px] p-5 sm:p-6">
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
              <p className="mt-3 text-sm text-slate">No major issues jumped out in this live scan. Keep the site fast and tracked.</p>
            )}
          </section>

          <section className="space-y-5">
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
            {leadError ? (
              <div className="rounded-2xl border border-coral/30 bg-[#fff1ea] px-4 py-3 text-sm leading-6 text-ink">
                <p>Your full report is ready. We could not send your details just now.</p>
                <p className="mt-1 text-slate">{leadError}</p>
                <button
                  type="button"
                  className="mt-2 font-semibold text-coral underline-offset-4 hover:underline"
                  disabled={submittingLead}
                  onClick={() => void sendLead(report)}
                >
                  {submittingLead ? "Sending…" : "Retry sending your details"}
                </button>
              </div>
            ) : null}
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex w-full justify-center text-center sm:w-auto"
            >
              Have BrandOS Fix This For You — Book a Free 15-Min Call
            </a>
          </section>
        </div>
      ) : null}
    </div>
  );
}
