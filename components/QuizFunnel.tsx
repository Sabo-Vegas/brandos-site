"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BOOKING_URL,
  leadMailtoHref,
  submitMarketingLead,
} from "@/lib/leads";
import {
  BUSINESS_TYPES,
  CHANNELS,
  GOALS,
  SPEND_BANDS,
  buildQuizResult,
  normalizeWebsite,
  type BusinessType,
  type Channel,
  type Goal,
  type QuizAnswers,
  type QuizResult,
  type SpendBand,
} from "@/lib/quiz";
import { Logo } from "./Logo";

const STORAGE_KEY = "brandos-quiz-result";

type Phase = "quiz" | "building" | "results";

const BUILD_LINES = [
  "Reading your answers",
  "Drafting Brand DNA",
  "Matching a 30-day plan",
];

const BUSINESS_CHEERS: Record<BusinessType, string> = {
  "Local Service / Brick & Mortar": "Great choice—local businesses see the fastest wins here.",
  "E-commerce / Online Brand": "Nice—product photos and Reels can do a lot of the selling.",
  "Hospitality / Events": "Perfect—dated offers fill tables, tickets, and weekends.",
  "B2B / Agency / SaaS": "Good—clear offers and booked calls are the win here.",
  Other: "We'll shape the first 30 days around what you actually sell.",
};

const GOAL_CHEERS: Record<Goal, string> = {
  "More leads & booked calls": "Nice—we'll map out your first 30 days around booked calls.",
  "More online sales": "Nice—we'll map out your first 30 days around checkout.",
  "Consistent social presence": "Nice—we'll map out a consistent first month of posts.",
  "Lower ad costs / better ROAS": "Nice—we'll map out the first 30 days around wasted spend.",
};

export function QuizFunnel() {
  const searchParams = useSearchParams();
  const presetUrl = searchParams.get("url") ?? "";

  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>("quiz");
  const [buildLine, setBuildLine] = useState(0);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [businessType, setBusinessType] = useState<BusinessType | "">("");
  const [goal, setGoal] = useState<Goal | "">("");
  const [channels, setChannels] = useState<Channel[]>([]);
  const [spend, setSpend] = useState<SpendBand | "">("");
  const [website, setWebsite] = useState(presetUrl);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [honey, setHoney] = useState("");
  const [answers, setAnswers] = useState<QuizAnswers | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);

  const progress = useMemo(() => Math.round(((step + 1) / 6) * 100), [step]);
  const cheer = useMemo(() => {
    if (step === 0 && businessType) return BUSINESS_CHEERS[businessType];
    if (step === 1 && goal) return GOAL_CHEERS[goal];
    if (step === 2 && channels.length > 0) {
      return "Nice—we'll map out your first 30 days around this.";
    }
    if (step === 3 && spend) return "Got it. We'll recommend a tier that matches this spend.";
    if (step === 4 && website.trim()) return "We'll carry this site into your Brand DNA.";
    if (step === 5 && name.trim()) return "Almost there—your 30-day plan is next.";
    return "";
  }, [step, businessType, goal, channels.length, spend, website, name]);

  function toggleChannel(channel: Channel) {
    setChannels((current) =>
      current.includes(channel) ? current.filter((item) => item !== channel) : [...current, channel],
    );
  }

  function canContinue(): boolean {
    if (submitting) return false;
    if (step === 0) return Boolean(businessType);
    if (step === 1) return Boolean(goal);
    if (step === 2) return channels.length > 0;
    if (step === 3) return Boolean(spend);
    if (step === 4) return true;
    return name.trim().length > 0 && email.trim().length > 0 && phone.trim().length > 0;
  }

  function revealPlan(nextAnswers: QuizAnswers, localResult: QuizResult) {
    setPhase("building");
    setBuildLine(0);
    window.setTimeout(() => setBuildLine(1), 650);
    window.setTimeout(() => setBuildLine(2), 1300);

    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ answers: nextAnswers, result: localResult }));
    } catch {
      // Private browsing can block storage. The plan still renders from memory.
    }
    window.setTimeout(() => {
      setAnswers(nextAnswers);
      setResult(localResult);
      setPhase("results");
    }, 2000);
  }

  async function submitLead(nextAnswers: QuizAnswers) {
    if (honey.trim()) {
      setSubmitError("We could not send your details. Please try again.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSubmitError("");

    const localResult = buildQuizResult(nextAnswers);
    const delivery = await submitMarketingLead(nextAnswers, localResult);
    setSubmitting(false);

    if (!delivery.ok) {
      setAnswers(nextAnswers);
      setResult(localResult);
      setSubmitError(delivery.error);
      return;
    }

    revealPlan(nextAnswers, localResult);
  }

  async function goNext() {
    setError("");
    setSubmitError("");
    if (step < 5) {
      if (step === 4 && website.trim() && !normalizeWebsite(website)) {
        setError("Enter a valid website, or skip this step.");
        return;
      }
      setStep((current) => current + 1);
      return;
    }

    if (!businessType || !goal || !spend) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email.");
      return;
    }
    if (!/^[+()\d\s.-]{7,24}$/.test(phone.trim())) {
      setError("Enter a valid phone number.");
      return;
    }
    const nextAnswers: QuizAnswers = {
      businessType,
      goal,
      channels,
      spend,
      website: website.trim() ? normalizeWebsite(website) : "",
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
    };
    await submitLead(nextAnswers);
  }

  if (phase === "building") {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="relative grid h-24 w-24 place-items-center">
          <span className="pulse-ring absolute inset-0 rounded-full border border-coral/50" />
          <span className="h-14 w-14 rounded-full bg-amber/30 ring-1 ring-coral/40" />
        </div>
        <h1 className="font-display mt-8 text-3xl font-semibold">
          Building your Brand DNA & 30-Day Growth Plan...
        </h1>
        <p className="mt-3 text-slate">{BUILD_LINES[buildLine]}</p>
      </main>
    );
  }

  if (phase === "results" && result) {
    return (
      <main className="mx-auto min-h-screen max-w-3xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex items-center justify-between">
          <Logo />
          <Link href="/" className="text-sm text-slate hover:text-ink">
            Back to site
          </Link>
        </div>

        <section className="celebrate overflow-hidden rounded-[28px] border border-line bg-surface shadow-[0_18px_40px_rgba(80,48,24,0.08)]">
          <div className="p-5 sm:p-6">
            <p className="inline-flex rounded-full bg-emerald/15 px-3 py-1 text-xs font-semibold text-emerald">
              Lead received
            </p>
            <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Your custom BrandOS growth plan is on the way
            </h1>
            <p className="mt-4 text-sm leading-6 text-slate">
              We have your answers, contact details, and a draft of {result.brandName}&apos;s first 30 days.
              Grab a time if you want to walk through the plan live.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex"
              >
                Book Your Free 15-Min Strategy Call
              </a>
              <a
                href={result.tierCheckoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost inline-flex"
              >
                Start With {result.tierName}
              </a>
            </div>
          </div>
          <img
            src="/images/office-collab.jpg"
            alt="Two colleagues celebrating after reviewing a growth plan"
            className="photo h-36 sm:h-44"
          />
        </section>

        <section className="card mt-6 rounded-3xl p-5">
          <h2 className="font-display text-xl font-semibold">Brand DNA</h2>
          <p className="mt-3 text-sm leading-6 text-slate">{result.brandDna}</p>
          <dl className="mt-4 space-y-3 text-sm leading-6">
            <div>
              <dt className="font-semibold text-coral">Tone</dt>
              <dd className="text-slate">{result.tone}</dd>
            </div>
            <div>
              <dt className="font-semibold text-coral">Audience</dt>
              <dd className="text-slate">{result.audience}</dd>
            </div>
            <div>
              <dt className="font-semibold text-coral">Offer</dt>
              <dd className="text-slate">{result.offer}</dd>
            </div>
          </dl>
        </section>

        <section className="card mt-4 rounded-3xl p-5 ring-1 ring-emerald/40">
          <p className="text-sm font-semibold text-emerald">Recommended tier</p>
          <h2 className="font-display mt-2 text-2xl font-semibold">{result.tierName}</h2>
          <p className="mt-3 inline-flex w-fit rounded-full bg-coral/10 px-2.5 py-1 text-xs font-semibold text-coral">
            First 10 Founding Clients — 90-Day Intro Rate
          </p>
          <p className="mt-3 text-lg font-medium text-slate line-through">{result.tierRegularPrice}</p>
          <p className="mt-1 font-display text-3xl font-bold">
            {result.tierIntroPrice}
            <span className="text-base font-medium text-slate"> intro rate</span>
          </p>
          <p className="mt-2 text-sm leading-6 text-slate">
            for your first 3 months, then {result.tierRegularPrice} — cancel anytime
          </p>
          <p className="mt-2 text-sm leading-6 text-slate">{result.tierReason}</p>
          <a
            href={result.tierCheckoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary mt-4 inline-flex"
          >
            Start with {result.tierName} →
          </a>
        </section>

        <section className="mt-6">
          <h2 className="font-display text-xl font-semibold">Sample posts and ads for your first 30 days</h2>
          <p className="mt-2 text-sm text-slate">
            Drafts for your business type and goal. The live versions get written after we lock Brand DNA.
          </p>
          <div className="mt-4 space-y-3">
            {result.ideas.map((idea) => (
              <article key={idea.title} className="card overflow-hidden rounded-2xl">
                <img src={idea.image} alt={idea.alt} className="photo h-40" />
                <div className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-coral">{idea.channel}</p>
                  <h3 className="mt-2 font-semibold">{idea.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate">{idea.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-8">
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex w-full sm:w-auto"
          >
            Book Your Free 15-Min Strategy Call
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col px-4 py-6 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <Logo />
        <Link href="/" className="text-sm text-slate hover:text-ink">
          Exit
        </Link>
      </div>
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between gap-3 text-xs text-slate">
          <span>
            Step {step + 1} of 6 — Let&apos;s build your growth plan
          </span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#f0e8df]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-coral to-amber transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="rise flex-1" key={step}>
        {step === 0 && (
          <Question title="What kind of business do you run?">
            {BUSINESS_TYPES.map((option) => (
              <Choice key={option} selected={businessType === option} onClick={() => setBusinessType(option)}>
                {option}
              </Choice>
            ))}
          </Question>
        )}
        {step === 1 && (
          <Question title="What’s your #1 goal for the next 90 days?">
            {GOALS.map((option) => (
              <Choice key={option} selected={goal === option} onClick={() => setGoal(option)}>
                {option}
              </Choice>
            ))}
          </Question>
        )}
        {step === 2 && (
          <Question title="Which channels do you want on autopilot?" hint="Select every channel you want covered.">
            {CHANNELS.map((option) => (
              <Choice key={option} selected={channels.includes(option)} onClick={() => toggleChannel(option)}>
                {option}
              </Choice>
            ))}
          </Question>
        )}
        {step === 3 && (
          <Question title="How much are you spending on marketing right now?">
            {SPEND_BANDS.map((option) => (
              <Choice key={option} selected={spend === option} onClick={() => setSpend(option)}>
                {option}
              </Choice>
            ))}
          </Question>
        )}
        {step === 4 && (
          <Question title="Paste your website URL" hint="Optional. We will carry it into your plan.">
            <input
              className="field"
              placeholder="yourbrand.com"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
              inputMode="url"
              autoComplete="url"
            />
            <button
              type="button"
              className="mt-3 text-sm text-slate underline-offset-4 hover:text-ink hover:underline"
              onClick={() => {
                setWebsite("");
                setError("");
                setStep(5);
              }}
            >
              Skip — I don’t have a site yet
            </button>
          </Question>
        )}
        {step === 5 && (
          <Question title="Where should we send your custom Brand DNA & 30-Day Plan?">
            <div className="space-y-3">
              <input className="field" placeholder="Name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
              <input className="field" placeholder="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
              <input className="field" placeholder="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" />
              <label className="sr-only" htmlFor="company-website-confirm">
                Company
              </label>
              <input
                id="company-website-confirm"
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
                value={honey}
                onChange={(event) => setHoney(event.target.value)}
              />
              <p className="text-xs leading-5 text-slate">
                We use these details to send the plan and follow up about the strategy call. We do not sell them.
              </p>
            </div>
          </Question>
        )}
      </div>

      {cheer ? <p className="mt-4 rounded-2xl bg-emerald/10 px-4 py-3 text-sm font-medium text-emerald">{cheer}</p> : null}
      {error ? <p className="mt-3 text-sm text-coral">{error}</p> : null}
      {submitError ? (
        <div className="mt-3 rounded-2xl border border-coral/30 bg-[#fff1ea] px-4 py-3 text-sm leading-6 text-ink">
          <p>{submitError}</p>
          <p className="mt-2 text-slate">
            Retry below, or email the same details to{" "}
            {answers && result ? (
              <a className="font-semibold text-coral underline-offset-4 hover:underline" href={leadMailtoHref(answers, result)}>
                webandappbuildersvegas@gmail.com
              </a>
            ) : (
              "webandappbuildersvegas@gmail.com"
            )}
            .
          </p>
        </div>
      ) : null}

      <div className="mt-6 flex gap-3 pb-4">
        {step > 0 ? (
          <button
            type="button"
            className="btn-ghost inline-flex flex-1"
            disabled={submitting}
            onClick={() => setStep((current) => current - 1)}
          >
            Back
          </button>
        ) : null}
        <button type="button" className="btn-primary inline-flex flex-[2]" disabled={!canContinue()} onClick={() => void goNext()}>
          {step === 5 ? (submitting ? "Sending your plan…" : submitError ? "Retry sending →" : "See my plan →") : "Continue →"}
        </button>
      </div>
    </main>
  );
}

function Question({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
      {hint ? <p className="mt-2 text-sm text-slate">{hint}</p> : null}
      <div className="mt-6 space-y-3">{children}</div>
    </section>
  );
}

function Choice({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className="choice">
      {children}
    </button>
  );
}
