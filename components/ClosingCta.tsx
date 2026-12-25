import Link from "next/link";

export function ClosingCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="card overflow-hidden rounded-[32px] px-6 py-10 sm:px-10">
        <p className="eyebrow">Start here</p>
        <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Paste the site. See the plan. Keep the veto.
        </h2>
        <p className="mt-3 max-w-xl text-slate">
          The 60-second quiz returns a draft Brand DNA, a recommended tier, and three sample ideas for your kind of business.
        </p>
        <Link href="/quiz/marketing" className="btn-primary mt-6 inline-flex">
          Take the 60-Second Quiz →
        </Link>
      </div>
    </section>
  );
}
