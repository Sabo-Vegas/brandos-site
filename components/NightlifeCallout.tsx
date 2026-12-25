import Link from "next/link";

const PHOTOS = [
  {
    src: "/images/club-dj.jpg",
    alt: "A DJ performing for a packed nightclub crowd under red lights",
  },
  {
    src: "/images/vip-lounge.jpg",
    alt: "A guest seated in a VIP lounge with sequined walls and colored lights",
  },
  {
    src: "/images/champagne-bar.jpg",
    alt: "A champagne flute on a bar, ready for bottle service",
  },
];

export function NightlifeCallout() {
  return (
    <section id="nightlife" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-8 sm:px-6">
      <div className="card overflow-hidden rounded-[32px]">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="px-6 py-10 sm:px-10">
            <p className="eyebrow">Hospitality & Nightlife</p>
            <h2 className="font-display mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Clubs, lounges, party buses, and VIP nights need a different playbook.
            </h2>
            <p className="mt-3 max-w-xl text-slate">
              Guest lists, table bookings, and weekend transport fill on a tighter clock than a cafe or boutique. BrandOS has a dedicated page for nightlife and event venues, with the offers, Reels, and ads that match how those nights actually sell.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/nightlife/" className="btn-primary inline-flex">
                See Nightlife & Events →
              </Link>
              <Link href="/quiz/marketing/" className="btn-ghost inline-flex">
                Start the 60-second quiz
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 p-4 sm:gap-3 sm:p-6 lg:grid-cols-2 lg:content-center">
            {PHOTOS.map((photo, index) => (
              <div
                key={photo.src}
                className={`overflow-hidden rounded-2xl border border-line ${index === 0 ? "lg:col-span-2" : ""}`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className={`photo h-28 sm:h-32 ${index === 0 ? "lg:h-52" : "lg:h-36"}`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
