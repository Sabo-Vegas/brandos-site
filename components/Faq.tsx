"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "Isn’t this just ChatGPT?",
    a: "ChatGPT gives you a draft and leaves the rest to you. BrandOS is a done-for-you marketing department: we plan the week, write in your Brand DNA, queue the work, and publish after you approve. You are hiring the loop, not another blank prompt box.",
  },
  {
    q: "How much time do I spend each week?",
    a: "About 10 minutes. The week lands in one approval queue. You skim it on your phone and tap Approve, or send a draft back with a note.",
  },
  {
    q: "How fast do we launch?",
    a: "The quiz gives you a draft Brand DNA and a 30-day plan. After the strategy call we lock access, voice, and the first week. Timing depends on account access and how quickly you approve. Most brands can review a first batch within a few days of kickoff.",
  },
  {
    q: "What if I don’t like a draft?",
    a: "Tap Edit and say what is off, in plain words. We revise it before anything ships. Nothing goes live without your yes.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Founding clients get the 90-day intro rate for the first 3 months, then the regular monthly rate. Plans stay month to month, with no long-term lock-in. Cancel anytime before month 4. You keep your content and your ad accounts.",
  },
];

export function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
      <p className="eyebrow">FAQ</p>
      <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Straight answers.
      </h2>
      <div className="mt-8 space-y-3">
        {FAQS.map((item, index) => {
          const expanded = open === index;
          return (
            <div key={item.q} className="card rounded-2xl">
              <button
                type="button"
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? -1 : index)}
              >
                <span className="font-medium">{item.q}</span>
                <span className="text-slate">{expanded ? "–" : "+"}</span>
              </button>
              {expanded ? <p className="px-5 pb-5 text-sm leading-6 text-slate">{item.a}</p> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
