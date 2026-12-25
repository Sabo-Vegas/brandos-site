const CHANNELS = [
  {
    title: "Paid Ads",
    detail: "Meta & Google",
    body: "Creative, copy, and campaign management. New variants when a winner shows up, and cuts when spend is wasted.",
  },
  {
    title: "Social Media",
    detail: "Reels, carousels, daily posts",
    body: "A steady feed in your voice: short video, carousels, and the daily posts that keep the brand present.",
  },
  {
    title: "Email",
    detail: "Flows & campaigns",
    body: "Welcome, follow-up, and abandoned-checkout flows, plus the campaigns that go out on a calendar.",
  },
  {
    title: "Local & Organic SEO",
    detail: "Blog posts + AI search visibility",
    body: "Pages and posts written so people, Google, and AI search tools can find and cite what you actually offer.",
  },
];

export function Channels() {
  return (
    <section id="channels" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
      <p className="eyebrow">Channels</p>
      <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
        All 4 channels covered.
      </h2>
      <p className="mt-3 max-w-2xl text-slate">
        One queue for the work that usually lives in four tools and three freelancers.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {CHANNELS.map((channel) => (
          <article key={channel.title} className="card rounded-3xl p-6">
            <p className="text-sm font-semibold text-cyan">{channel.detail}</p>
            <h3 className="font-display mt-2 text-2xl font-semibold">{channel.title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate">{channel.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
