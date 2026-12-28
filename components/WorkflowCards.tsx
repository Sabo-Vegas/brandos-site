const STEPS = [
  {
    kicker: "01 · Audit",
    title: "Website Grader Audit",
    detail: "Speed, SEO, broken links, and conversion tracking.",
  },
  {
    kicker: "02 · Fix",
    title: "SEO & Broken Link Fixes",
    detail: "Technical issues queued and repaired after you approve.",
  },
  {
    kicker: "03 · Reputation",
    title: "Automated Review Replies",
    detail: "Google reviews answered in your Brand DNA.",
  },
  {
    kicker: "04 · Proof",
    title: "Weekly & Monthly Growth Reports",
    detail: "Rankings, traffic, and leads in one recap.",
  },
];

export function WorkflowCards() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <svg
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
        viewBox="0 0 520 520"
        fill="none"
        aria-hidden="true"
      >
        <path
          className="connector-line"
          d="M168 92 C 250 92, 270 168, 352 168"
          stroke="url(#workflow-glow)"
          strokeWidth="2"
        />
        <path
          className="connector-line"
          d="M352 214 C 270 214, 250 292, 168 292"
          stroke="url(#workflow-glow)"
          strokeWidth="2"
        />
        <path
          className="connector-line"
          d="M168 338 C 250 338, 270 416, 352 416"
          stroke="url(#workflow-glow)"
          strokeWidth="2"
        />
        <defs>
          <linearGradient id="workflow-glow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c8ff3d" />
            <stop offset="55%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative grid gap-4 sm:grid-cols-2">
        {STEPS.map((step, index) => (
          <article
            key={step.title}
            className={`glass-panel relative rounded-[24px] p-4 sm:p-5 ${
              index % 2 === 1 ? "sm:translate-y-8" : ""
            } ${
              index === 0
                ? "float-card"
                : index === 1
                  ? "float-card float-card-delay"
                  : index === 2
                    ? "float-card float-card-delay-2"
                    : "float-card float-card-delay-3"
            }`}
          >
            {index < STEPS.length - 1 ? (
              <span
                className="pointer-events-none absolute -bottom-4 left-1/2 h-4 w-px -translate-x-1/2 bg-gradient-to-b from-lime to-cyan sm:hidden"
                aria-hidden="true"
              />
            ) : null}
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan">{step.kicker}</p>
            <h2 className="font-display mt-2 text-lg font-semibold tracking-tight text-ink">{step.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate">{step.detail}</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-gradient-to-r from-lime via-emerald to-cyan"
                style={{ width: `${58 + index * 12}%` }}
              />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
