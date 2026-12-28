import {
  FOUNDING_BADGE,
  FOUNDING_SUBHEAD,
  INTRO_MONTHS,
  INTRO_OFFER_LABEL,
  PLANS,
} from "@/lib/plans";

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-24 bg-surface/70">
      <div className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
        <p className="inline-flex rounded-full bg-lime/10 px-3 py-1 text-xs font-semibold text-lime">
          {FOUNDING_BADGE}
        </p>
        <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Done-for-you agency tiers.
        </h2>
        <p className="mt-3 max-w-2xl text-slate">{FOUNDING_SUBHEAD}</p>
        <p className="mt-2 max-w-2xl text-sm text-slate">
          Ad spend is paid to Meta and Google directly. These prices are the BrandOS retainer.
        </p>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              className={`card flex flex-col rounded-3xl p-6 ${
                plan.featured ? "ring-2 ring-emerald lg:-translate-y-2" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-2xl font-semibold">{plan.name}</h3>
                {plan.featured ? (
                  <span className="rounded-full bg-emerald/15 px-2.5 py-1 text-xs font-semibold text-emerald">
                    Most Popular
                  </span>
                ) : null}
              </div>
              <p className="mt-4 inline-flex w-fit rounded-full bg-lime/10 px-2.5 py-1 text-xs font-semibold text-lime">
                {INTRO_OFFER_LABEL}
              </p>
              <p className="mt-3 text-lg font-medium text-slate line-through">
                {plan.regularPrice}/mo
              </p>
              <p className="mt-1 font-display text-4xl font-bold">
                {plan.introPrice}
                <span className="text-base font-medium text-slate">/mo</span>
              </p>
              <p className="mt-2 text-sm leading-6 text-slate">
                for your first {INTRO_MONTHS} months, then {plan.regularPrice}/mo — cancel anytime
              </p>
              <p className="mt-3 text-sm leading-6 text-slate">{plan.summary}</p>
              <ul className="mt-5 space-y-2 text-sm text-ink">
                {plan.points.map((point) => (
                  <li key={point} className="flex gap-2">
                    <span className="text-emerald">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <a
                href={plan.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-6 inline-flex ${plan.featured ? "btn-primary" : "btn-ghost"}`}
              >
                {plan.featured ? "Start with Growth →" : `Start with ${plan.name} →`}
              </a>
            </article>
          ))}
        </div>
        <div className="card mt-6 rounded-3xl p-6">
          <h3 className="font-display text-xl font-semibold">The terms, plainly</h3>
          <p className="mt-3 text-sm leading-6 text-slate">
            Founding intro rate for the first 3 months · Regular monthly rate after that · Cancel
            anytime before month 4 · You own 100% of your content and ad accounts.
          </p>
          <ul className="mt-4 grid gap-2 text-sm text-slate sm:grid-cols-2">
            <li>Intro rate for 3 months, then the regular monthly price.</li>
            <li>Month to month. Leave when you want.</li>
            <li>Nothing publishes without your approval.</li>
            <li>Your ad accounts stay in your name.</li>
            <li>Drafts, files, and the Brand DNA are yours.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
