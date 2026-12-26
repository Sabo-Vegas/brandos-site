const BOTS = [
  {
    name: "Audit Bot",
    role: "Website Grader & technical SEO",
    body: "Scans speed, Google visibility, broken links, and conversion tracking, then queues the highest-impact fixes for your approval.",
  },
  {
    name: "Growth Bot",
    role: "SEO pages, listings & local search",
    body: "Drafts local SEO pages, directory updates, and ranking work so nearby customers can find and book you.",
  },
  {
    name: "Reputation Bot",
    role: "Reviews & growth reports",
    body: "Writes automated review replies and weekly or monthly ranking, traffic, and leads reports you can skim on your phone.",
  },
];

export function BotTeam() {
  return (
    <section id="bots" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
      <p className="eyebrow">3-bot AI marketing team</p>
      <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
        Three specialists. One approval queue.
      </h2>
      <p className="mt-3 max-w-2xl text-slate">
        BrandOS runs the audit, the fixes, and the reporting loop. You still tap Approve before anything publishes.
      </p>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {BOTS.map((bot, index) => (
          <article key={bot.name} className="glass-panel rounded-3xl p-6">
            <p className="font-display text-sm font-semibold text-lime">0{index + 1}</p>
            <h3 className="font-display mt-3 text-2xl font-semibold">{bot.name}</h3>
            <p className="mt-1 text-sm font-semibold text-cyan">{bot.role}</p>
            <p className="mt-3 text-sm leading-6 text-slate">{bot.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
