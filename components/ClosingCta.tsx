import Link from "next/link";

export function ClosingCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="card overflow-hidden rounded-[32px]">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="px-6 py-10 sm:px-10">
            <p className="eyebrow">Start here</p>
            <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              See the first 30 days before you spend a dollar.
            </h2>
            <p className="mt-3 max-w-xl text-slate">
              The 60-second quiz returns a draft Brand DNA, a recommended tier, and sample posts and ads for your kind of business.
            </p>
            <Link href="/quiz/marketing/" className="btn-primary mt-6 inline-flex">
              See Your Custom 30-Day Growth Plan Free →
            </Link>
            <p className="mt-3 text-sm text-slate">Takes 60 seconds · No credit card · Built around your business</p>
          </div>
          <div className="min-h-56">
            <img
              src="/images/office-collab.jpg"
              alt="Two colleagues celebrating a win after reviewing growth on a laptop"
              className="photo h-full min-h-56"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
