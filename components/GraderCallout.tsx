import Link from "next/link";

export function GraderCallout() {
  return (
    <section id="grader" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-8 sm:px-6">
      <div className="card overflow-hidden rounded-[32px]">
        <div className="grid items-center gap-8 px-6 py-10 sm:px-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="eyebrow">Free Website Grader</p>
            <h2 className="font-display mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Grade your website in under a minute.
            </h2>
            <p className="mt-3 max-w-xl text-slate">
              Paste a URL for a live scan of speed, Google visibility, broken links, and conversion tracking. See the letter grade first, then we email the issues to fix.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/grader/" className="btn-primary inline-flex">
                Grade my website free →
              </Link>
              <Link href="/quiz/marketing/" className="btn-ghost inline-flex">
                Prefer a 30-day growth plan?
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["A–F", "letter grade"],
              ["Live", "PageSpeed + on-page scan"],
              ["SEO", "titles, schema, sitemap"],
              ["Leads", "calls, forms, tracking"],
            ].map(([title, detail]) => (
              <div key={title} className="rounded-2xl border border-line bg-warm px-4 py-4">
                <p className="font-display text-2xl font-semibold text-ink">{title}</p>
                <p className="mt-1 text-sm text-slate">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
