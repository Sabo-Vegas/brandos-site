const STEPS = [
  {
    n: "01",
    title: "Paste your website",
    body: "BrandOS reads your site and builds your Brand DNA: tone, offers, and audience.",
    image: "/images/laptop-work.jpg",
    alt: "Hands pointing at a laptop while reviewing a website",
  },
  {
    n: "02",
    title: "Get your 30-day audit & plan",
    body: "See what’s missing and preview real sample posts, ads, and emails before anything goes live.",
    image: "/images/marketing-meeting.jpg",
    alt: "A team mapping a marketing plan on a wall of notes",
  },
  {
    n: "03",
    title: "Launch on autopilot",
    body: "Every week’s content lands in one clean approval queue. Tap Approve from your phone; we publish and optimize.",
    image: "/images/founder-cafe.jpg",
    alt: "A salon owner smiling at the front desk while a customer pays",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-surface/70">
      <div className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
        <p className="eyebrow">How it works</p>
        <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Three steps. Then the week runs without you in the tools.
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <article key={step.n} className="card overflow-hidden rounded-3xl">
              <img src={step.image} alt={step.alt} className="photo h-44" />
              <div className="p-6">
                <p className="font-display text-sm font-semibold text-lime">{step.n}</p>
                <h3 className="font-display mt-3 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate">{step.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
