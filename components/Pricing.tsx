import Link from "next/link";

const PLANS = [
  {
    name: "Starter",
    price: "$499",
    featured: false,
    summary: "Social media (12 posts/mo) + 2 email campaigns/mo + Brand DNA setup + weekly 1-tap phone approvals.",
    points: [
      "12 social posts each month",
      "2 email campaigns each month",
      "Brand DNA setup",
      "Weekly 1-tap phone approvals",
    ],
  },
  {
    name: "Growth",
    price: "$899",
    featured: true,
    summary:
      "Full marketing department—Meta/Google ad creative & management, 20+ social posts/mo, email flows & campaigns, 4 SEO blog posts/mo, and weekly performance recaps.",
    points: [
      "Meta & Google ad creative and management",
      "20+ social posts each month",
      "Email flows and campaigns",
      "4 SEO blog posts each month",
      "Weekly performance recaps",
    ],
  },
  {
    name: "Scale",
    price: "$1,499",
    featured: false,
    summary:
      "Multi-location or high-growth brands—unlimited ad variants, daily social, full lifecycle email/SMS, weekly strategy check-ins, priority turnaround.",
    points: [
      "Unlimited ad variants",
      "Daily social",
      "Full lifecycle email and SMS",
      "Weekly strategy check-ins",
      "Priority turnaround",
    ],
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="bg-surface">
      <div className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
        <p className="eyebrow">Pricing</p>
        <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Done-for-you agency tiers.
        </h2>
        <p className="mt-3 max-w-2xl text-slate">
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
              <p className="mt-4 font-display text-4xl font-semibold">
                {plan.price}
                <span className="text-base font-medium text-slate">/mo</span>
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
              <Link
                href="/quiz/marketing/"
                className={`mt-6 inline-flex ${plan.featured ? "btn-primary" : "btn-ghost"}`}
              >
                {plan.featured ? "Start with Growth →" : `Ask about ${plan.name} →`}
              </Link>
            </article>
          ))}
        </div>
        <div className="card mt-6 rounded-3xl p-6">
          <h3 className="font-display text-xl font-semibold">The terms, plainly</h3>
          <p className="mt-3 text-sm leading-6 text-slate">
            No long-term lock-in · Cancel anytime · You own 100% of your content and ad accounts.
          </p>
          <ul className="mt-4 grid gap-2 text-sm text-slate sm:grid-cols-2">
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
