const CHANNELS = [
  {
    title: "Paid Ads",
    detail: "Meta & Google",
    body: "Creative, copy, and campaign management. New variants when a winner shows up, and cuts when spend is wasted.",
    image: "/images/analytics-desk.jpg",
    alt: "A laptop showing campaign analytics on a desk",
  },
  {
    title: "Social Media",
    detail: "Reels, carousels, daily posts",
    body: "A steady feed in your voice: short video, carousels, and the daily posts that keep the brand present.",
    image: "/images/coffee-counter.jpg",
    alt: "A neighborhood cafe interior ready for social posts",
  },
  {
    title: "Email",
    detail: "Flows & campaigns",
    body: "Welcome, follow-up, and abandoned-checkout flows, plus the campaigns that go out on a calendar.",
    image: "/images/yoga-studio.jpg",
    alt: "A yoga session used as email campaign photography for a wellness studio",
  },
  {
    title: "Local & Organic SEO",
    detail: "Blog posts + AI search visibility",
    body: "Pages and posts written so people, Google, and AI search tools can find and cite what you actually offer.",
    image: "/images/local-market.jpg",
    alt: "A colorful local market stall for SEO and local search stories",
  },
];

export function Channels() {
  return (
    <section id="channels" className="scroll-mt-24 bg-surface/70">
      <div className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
        <p className="eyebrow">Channels</p>
        <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          All 4 channels covered.
        </h2>
        <p className="mt-3 max-w-2xl text-slate">
          One queue for the work that usually lives in four tools and three freelancers.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {CHANNELS.map((channel) => (
            <article key={channel.title} className="card overflow-hidden rounded-3xl">
              <img src={channel.image} alt={channel.alt} className="photo h-48" />
              <div className="p-6">
                <p className="text-sm font-semibold text-lime">{channel.detail}</p>
                <h3 className="font-display mt-2 text-2xl font-semibold">{channel.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate">{channel.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
