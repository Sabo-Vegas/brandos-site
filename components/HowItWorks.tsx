const STEPS = [
  {
    n: "01",
    title: "Paste your website",
    body: "BrandOS reads your site and builds your Brand DNA: tone, offers, and audience.",
  },
  {
    n: "02",
    title: "Get your 30-day audit & plan",
    body: "See what’s missing and preview real sample posts, ads, and emails before anything goes live.",
  },
  {
    n: "03",
    title: "Launch on autopilot",
    body: "Every week’s content lands in one clean approval queue. Tap Approve from your phone; we publish and optimize.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
      <p className="eyebrow">How it works</p>
      <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
        Three steps. Then the week runs without you in the tools.
      </h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {STEPS.map((step) => (
          <article key={step.n} className="card rounded-3xl p-6">
            <p className="font-display text-sm font-semibold text-emerald">{step.n}</p>
            <h3 className="font-display mt-4 text-xl font-semibold">{step.title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate">{step.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
