const CARDS = [
  {
    kicker: "Creative signal",
    title: "Reels beating carousels 3× — queue 4 more?",
    body: "When a format pulls ahead, the next drafts follow the winner. You still approve before anything ships.",
    image: "/images/lounge-cocktails.jpg",
    alt: "Guests with cocktails in a lounge, styled as a winning Reel still",
  },
  {
    kicker: "Calendar",
    title: "30 days of social content ready — approve?",
    body: "A month of posts can land in one review, so you are not rewriting captions on Sunday night.",
    image: "/images/party-bus-lounge.jpg",
    alt: "A luxury party bus interior ready for a month of event posts",
  },
  {
    kicker: "Lifecycle",
    title: "Abandoned checkout flow drafted",
    body: "The follow-up email is written and waiting. You edit the offer or tap Approve.",
    image: "/images/boutique-rack.jpg",
    alt: "A boutique display used as the header for a checkout follow-up email",
  },
];

export function Autopilot() {
  return (
    <section>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="eyebrow">Proactive autopilot</p>
        <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Recommendations show up already drafted.
        </h2>
        <p className="mt-3 max-w-2xl text-slate">
          These are examples of the notes that land in the queue. Your real recommendations come from your accounts and your approvals.
        </p>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {CARDS.map((card) => (
            <article key={card.title} className="card overflow-hidden rounded-3xl">
              <img src={card.image} alt={card.alt} className="photo h-40" />
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-coral">{card.kicker}</p>
                <h3 className="font-display mt-3 text-xl font-semibold leading-7">{card.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate">{card.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
