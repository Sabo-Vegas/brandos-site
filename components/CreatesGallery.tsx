const CREATES = [
  {
    kind: "Instagram Reel",
    title: "Friday night at the bar",
    caption: "Hook, three shots, and a caption that sounds like the room after dark.",
    image: "/images/cocktail-bar.jpg",
    alt: "A neighborhood cocktail bar styled as a Reel still",
    tall: true,
  },
  {
    kind: "Meta ad",
    title: "Weekend table, book tonight",
    caption: "A local offer with the real room, the plate, and one CTA.",
    image: "/images/brunch-table.jpg",
    alt: "A plated dinner used as a Meta ad creative",
    tall: false,
  },
  {
    kind: "Email campaign",
    title: "Thursday note to regulars",
    caption: "Subject line, preview text, and a short body with one next step.",
    image: "/images/bakery-bread.jpg",
    alt: "Fresh bakery loaves used as an email header photo",
    tall: false,
  },
  {
    kind: "Local spotlight",
    title: "Meet the stylist on 4th",
    caption: "A neighborhood story that makes the salon easy to find and book.",
    image: "/images/salon-stylist.jpg",
    alt: "A stylist finishing a cut for a local salon spotlight",
    tall: true,
  },
  {
    kind: "Instagram Reel",
    title: "Class in motion",
    caption: "Short video that shows the room, the coach, and how to join.",
    image: "/images/gym-class.jpg",
    alt: "A fitness class used as a Reel still",
    tall: true,
  },
  {
    kind: "Meta ad",
    title: "New arrivals this week",
    caption: "Product-first creative for shoppers deciding on their phone.",
    image: "/images/storefront.jpg",
    alt: "A clothing boutique interior used as an ad creative",
    tall: false,
  },
  {
    kind: "Email campaign",
    title: "Tables left for Saturday",
    caption: "A dated note to past guests with the offer and a booking link.",
    image: "/images/restaurant-room.jpg",
    alt: "A restaurant dining room used in an email campaign",
    tall: false,
  },
  {
    kind: "Local spotlight",
    title: "The florist around the corner",
    caption: "Real product photography that feels like the shop, not a template.",
    image: "/images/florist-shop.jpg",
    alt: "A hand-tied bouquet for a local florist spotlight",
    tall: true,
  },
];

export function CreatesGallery() {
  return (
    <section id="creates" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
      <p className="eyebrow">What BrandOS creates for you</p>
      <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
        Reels, ads, emails, and local stories that look like your business.
      </h2>
      <p className="mt-3 max-w-2xl text-slate">
        Sample creative directions. Your live versions get written from your Brand DNA after kickoff.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CREATES.map((item) => (
          <article key={item.title} className="card overflow-hidden rounded-3xl">
            <div className={`relative ${item.tall ? "h-64" : "h-48"}`}>
              <img src={item.image} alt={item.alt} className="photo" />
              <span className="absolute left-3 top-3 rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-semibold text-coral shadow-sm">
                {item.kind}
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-display text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate">{item.caption}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
