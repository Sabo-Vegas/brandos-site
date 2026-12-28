"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GrowthEngineCanvas } from "./GrowthEngineCanvas";

const STEPS = [
  {
    start: 0,
    end: 0.2,
    side: "left" as const,
    kicker: "01 · Core",
    title: "The Anatomy of Local Growth",
    body: "A BrandOS growth engine starts as a dark wireframe: your website, your market, and the weekly loop that turns searches into booked customers.",
  },
  {
    start: 0.2,
    end: 0.4,
    side: "left" as const,
    kicker: "02 · Website",
    title: "Website Grader & Technical Fixes",
    body: "404s, speed, mobile tap-to-call, and schema lock into the first glowing layer.",
  },
  {
    start: 0.4,
    end: 0.6,
    side: "right" as const,
    kicker: "03 · Search",
    title: "Local SEO & Google Presence",
    body: "GSC, GA4, local rankings, and monthly content snap into place around the core.",
  },
  {
    start: 0.6,
    end: 0.8,
    side: "left" as const,
    kicker: "04 · Follow-up",
    title: "Automated Reviews & Email Flows",
    body: "24/7 review responses and lead follow-ups lock in as the third layer.",
  },
  {
    start: 0.8,
    end: 1,
    side: "right" as const,
    kicker: "05 · Convert",
    title: "Built to Convert. Ready in 90 Days.",
    body: "The full engine pulses with live metric badges: grade, rankings, replies, and booked leads.",
  },
];

const BADGES = [
  ["A–F", "live grade"],
  ["GSC", "local rankings"],
  ["24/7", "review replies"],
  ["90d", "founding runway"],
];

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function stepOpacity(progress: number, start: number, end: number) {
  if (progress < start || progress > end) return 0;
  const fade = 0.028;
  if (start > 0 && progress < start + fade) return clamp01((progress - start) / fade);
  if (end < 1 && progress > end - fade) return clamp01((end - progress) / fade);
  return 1;
}

function StepCopy({
  kicker,
  title,
  body,
  align = "left",
}: {
  kicker: string;
  title: string;
  body: string;
  align?: "left" | "right";
}) {
  return (
    <article className={`max-w-sm ${align === "right" ? "lg:ml-auto lg:text-right" : ""}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan">{kicker}</p>
      <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-slate sm:text-base">{body}</p>
    </article>
  );
}

export function GrowthEngine() {
  const trackRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduced(media.matches);
    syncMotion();
    media.addEventListener("change", syncMotion);
    return () => media.removeEventListener("change", syncMotion);
  }, []);

  const visualProgress = reduced ? 1 : progress;

  useEffect(() => {
    if (reduced) return;

    let frame = 0;
    const update = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const total = Math.max(1, track.offsetHeight - window.innerHeight);
      const next = clamp01(-rect.top / total);
      setProgress((current) => (Math.abs(current - next) < 0.001 ? current : next));
    };

    const onScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  const activeIndex = useMemo(() => {
    const index = STEPS.findIndex((step) => visualProgress >= step.start && visualProgress < step.end);
    return index === -1 ? STEPS.length - 1 : index;
  }, [visualProgress]);

  const activeStep = STEPS[activeIndex] ?? STEPS[0];

  if (reduced) {
    return (
      <section id="growth-engine" className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-label="Anatomy of local growth">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div className="relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden">
            <GrowthEngineCanvas progress={1} />
          </div>
          <div className="space-y-6">
            {STEPS.map((step) => (
              <StepCopy key={step.title} kicker={step.kicker} title={step.title} body={step.body} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={trackRef} id="growth-engine" className="relative h-[480vh]" aria-label="Anatomy of local growth">
      <div className="sticky top-0 flex min-h-[100dvh] items-center overflow-hidden bg-[#050706]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(200,255,61,0.08),transparent_42%),radial-gradient(circle_at_70%_40%,rgba(34,211,238,0.08),transparent_36%)]" />

        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-4 pb-28 pt-20 sm:px-6 lg:block lg:h-[100dvh] lg:max-w-none lg:px-0 lg:pb-0 lg:pt-0">
          <div className="relative mx-auto aspect-square w-[min(100%,280px)] sm:w-[min(100%,340px)] lg:absolute lg:left-1/2 lg:top-1/2 lg:w-[min(72vh,640px)] lg:-translate-x-1/2 lg:-translate-y-1/2">
            <GrowthEngineCanvas progress={visualProgress} />
            <div
              className="pointer-events-none absolute inset-x-3 bottom-2 hidden flex-wrap justify-center gap-2 sm:flex"
              style={{ opacity: clamp01((visualProgress - 0.8) / 0.12) }}
            >
              {BADGES.map(([value, label]) => (
                <span
                  key={label}
                  className="rounded-full border border-lime/30 bg-[#07110a]/80 px-2.5 py-1 text-[11px] font-semibold text-lime shadow-[0_0_18px_rgba(200,255,61,0.18)]"
                >
                  {value} · {label}
                </span>
              ))}
            </div>
          </div>

          <div className="pointer-events-none absolute inset-y-0 left-[max(1.5rem,calc((100vw-72rem)/2))] hidden w-[min(28vw,320px)] items-center lg:flex">
            {STEPS.filter((step) => step.side !== "right").map((step) => {
              const opacity = stepOpacity(visualProgress, step.start, step.end);
              return (
                <div
                  key={step.title}
                  className="absolute inset-x-0"
                  style={{ opacity, transform: `translateY(${(1 - opacity) * 16}px)` }}
                >
                  <StepCopy kicker={step.kicker} title={step.title} body={step.body} />
                </div>
              );
            })}
          </div>

          <div className="pointer-events-none absolute inset-y-0 right-[max(1.5rem,calc((100vw-72rem)/2))] hidden w-[min(28vw,320px)] items-center lg:flex">
            {STEPS.filter((step) => step.side === "right").map((step) => {
              const opacity = stepOpacity(visualProgress, step.start, step.end);
              return (
                <div
                  key={step.title}
                  className="absolute inset-x-0"
                  style={{ opacity, transform: `translateY(${(1 - opacity) * 16}px)` }}
                >
                  <StepCopy kicker={step.kicker} title={step.title} body={step.body} align="right" />
                </div>
              );
            })}
          </div>

          <div
            className="relative z-10 mt-4 w-full rounded-3xl bg-[#050706]/88 px-1 py-2 lg:hidden"
            style={{ opacity: stepOpacity(visualProgress, activeStep.start, activeStep.end) }}
          >
            <StepCopy kicker={activeStep.kicker} title={activeStep.title} body={activeStep.body} />
            {visualProgress >= 0.8 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {BADGES.map(([value, label]) => (
                  <span
                    key={label}
                    className="rounded-full border border-lime/30 bg-[#07110a]/80 px-2.5 py-1 text-[11px] font-semibold text-lime"
                  >
                    {value} · {label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-6 hidden items-center justify-center gap-3 lg:flex">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate">Scroll</span>
          <div className="relative h-1 w-36 overflow-hidden rounded-full bg-white/10">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-lime to-cyan"
              style={{ width: `${Math.max(8, visualProgress * 100)}%` }}
            />
          </div>
          <span className="text-[10px] font-semibold text-lime">{Math.round(visualProgress * 100)}%</span>
        </div>

        <div className="absolute inset-x-0 bottom-20 flex items-center justify-center gap-3 lg:hidden">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime">
            {Math.round(visualProgress * 100)}%
          </span>
          {STEPS.map((step, index) => (
            <span
              key={step.kicker}
              className={`h-1.5 rounded-full ${index === activeIndex ? "w-6 bg-lime" : "w-1.5 bg-white/20"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
