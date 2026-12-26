import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { MobileCta } from "@/components/MobileCta";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "BrandOS for Nightlife, Hospitality & Events",
  description:
    "Marketing for nightclubs, lounges, party buses, and VIP event venues. Fill guest lists, book tables, and lock in weekend reservations with ads, Reels, local SEO, and weekly reporting.",
  alternates: {
    canonical: "/nightlife/",
  },
};

const HERO_SHOTS = [
  {
    src: "/images/club-crowd.jpg",
    alt: "A nightclub crowd under blue and green stage lights with confetti in the air",
    className: "col-span-2",
  },
  {
    src: "/images/dj-booth.jpg",
    alt: "A DJ mixing at a booth with purple stage lighting",
    className: "",
  },
  {
    src: "/images/party-bus-lounge.jpg",
    alt: "The interior of a luxury party bus with leather seating and LED lights",
    className: "",
  },
];

const GALLERY = [
  {
    src: "/images/dj-stage.jpg",
    alt: "A DJ on stage with red lights and a crowd in front of the booth",
    label: "DJ nights",
  },
  {
    src: "/images/dj-neon.jpg",
    alt: "Two DJs working a neon-lit club booth",
    label: "Club atmosphere",
  },
  {
    src: "/images/champagne-party.jpg",
    alt: "A host pouring champagne for a private celebration",
    label: "Private events",
  },
  {
    src: "/images/vip-lounge.jpg",
    alt: "A VIP guest in a lounge with sequined walls",
    label: "VIP lounges",
  },
  {
    src: "/images/lounge-cocktails.jpg",
    alt: "Two guests with cocktails at a lounge table",
    label: "Bottle & table service",
  },
  {
    src: "/images/champagne-stage.jpg",
    alt: "Champagne spraying over a celebrating crowd at a live event",
    label: "Event nights",
  },
  {
    src: "/images/champagne-bar.jpg",
    alt: "A champagne flute on a dimly lit bar",
    label: "Bottle service",
  },
  {
    src: "/images/limo-interior.jpg",
    alt: "A luxury limousine interior with cream leather seating",
    label: "Group transport",
  },
  {
    src: "/images/wine-toast.jpg",
    alt: "Friends toasting with wine glasses at a celebration",
    label: "Group nights",
  },
];

const DELIVERABLES = [
  {
    title: "Filled guest lists",
    body: "Dated offers, door lists, and reminder campaigns that turn interest into names on the list before the weekend.",
  },
  {
    title: "VIP table bookings",
    body: "Creative and follow-up built around bottle service, minimums, and the tables you actually want filled.",
  },
  {
    title: "Party bus reservations",
    body: "Group-night offers, pickup windows, and booking CTAs for bachelor parties, birthdays, and concert runs.",
  },
  {
    title: "Local SEO & Google rankings",
    body: "Pages and posts that help nearby guests find the club, lounge, or party bus when they search tonight or this weekend.",
  },
  {
    title: "Short-form social Reels",
    body: "High-energy cuts of the room, the DJ, the bus, and the table — written in your voice and queued for approval.",
  },
  {
    title: "Paid ads",
    body: "Meta and Google campaigns aimed at the nights, neighborhoods, and group sizes that fill the room and the vehicle.",
  },
  {
    title: "Weekly & monthly reporting",
    body: "A clear recap of what ran, what booked, and what to push next — so you can approve the next week in minutes.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Share the venue or fleet",
    body: "Paste the website. BrandOS drafts Brand DNA around your nights, packages, and the guests you want through the door.",
  },
  {
    n: "02",
    title: "Preview the first 30 days",
    body: "See sample Reels, ads, and booking offers for guest lists, VIP tables, and party bus weekends before anything goes live.",
  },
  {
    n: "03",
    title: "Approve from your phone",
    body: "Each week lands in one queue. Tap Approve, and the posts, ads, and follow-ups go out on schedule.",
  },
];

const FAQS = [
  {
    q: "Is this only for nightclubs?",
    a: "No. The same system covers lounges, party buses, limo and group transport, and VIP event venues. The offers change; the weekly approval loop stays the same.",
  },
  {
    q: "Can you help fill a specific weekend?",
    a: "Yes. Dated guest-list pushes, table offers, and party bus packages are built around the nights you need to sell, then queued for your approval.",
  },
  {
    q: "Do we keep our ad accounts and content?",
    a: "Yes. You own the accounts and the creative. BrandOS drafts, you approve, and the work stays with your brand.",
  },
];

export default function NightlifePage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 lg:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="eyebrow">Hospitality, Nightlife & Events</p>
              <h1 className="font-display mt-4 max-w-xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Fill the list. Book the table. Roll the bus.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate sm:text-lg">
                BrandOS is the marketing department for nightclubs, lounges, party buses, and VIP event venues. We plan the week, write the offers, and queue the ads and Reels. You tap Approve.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/quiz/marketing/" className="btn-primary inline-flex">
                  See Your Nightlife Growth Plan →
                </Link>
                <Link href="/" className="btn-ghost inline-flex">
                  For other local businesses
                </Link>
              </div>
              <p className="mt-3 text-sm text-slate">Takes 60 seconds · No credit card · Built around your nights</p>
              <div className="mt-8 grid grid-cols-3 gap-3 text-sm">
                {[
                  ["Guest lists", "filled before the weekend"],
                  ["VIP tables", "offers that match the room"],
                  ["Party buses", "group bookings on the calendar"],
                ].map(([title, detail]) => (
                  <div key={title} className="rounded-2xl border border-line bg-surface px-3 py-3">
                    <p className="font-display text-base font-semibold text-ink">{title}</p>
                    <p className="mt-1 text-xs leading-4 text-slate">{detail}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {HERO_SHOTS.map((shot) => (
                <div
                  key={shot.src}
                  className={`overflow-hidden rounded-[24px] border border-line ${shot.className}`}
                >
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    className={`photo ${shot.className ? "h-52 sm:h-64" : "h-36 sm:h-44"}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-surface/70">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <p className="eyebrow">The rooms you sell</p>
            <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Photography that looks like a Friday night, not a stock template.
            </h2>
            <p className="mt-3 max-w-2xl text-slate">
              Clubs, DJ booths, VIP lounges, bottle service, and luxury group transport — the same visual energy your guests already share.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {GALLERY.map((item) => (
                <article key={item.src} className="card overflow-hidden rounded-3xl">
                  <img src={item.src} alt={item.alt} className="photo h-52" />
                  <div className="p-4">
                    <p className="text-sm font-semibold text-lime">{item.label}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="eyebrow">What we deliver</p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Marketing built for nights that sell out on a deadline.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DELIVERABLES.map((item) => (
              <article key={item.title} className="card rounded-3xl p-6">
                <h3 className="font-display text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate">{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-surface/70">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <p className="eyebrow">How it works</p>
            <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Three steps. Then the week runs without you in the tools.
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {STEPS.map((step) => (
                <article key={step.n} className="card rounded-3xl p-6">
                  <p className="font-display text-sm font-semibold text-lime">{step.n}</p>
                  <h3 className="font-display mt-3 text-xl font-semibold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate">{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="eyebrow">Questions</p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Straight answers for nightlife operators.
          </h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((item) => (
              <article key={item.q} className="card rounded-3xl p-6">
                <h3 className="font-display text-lg font-semibold">{item.q}</h3>
                <p className="mt-2 text-sm leading-6 text-slate">{item.a}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="card overflow-hidden rounded-[32px]">
            <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
              <div className="px-6 py-10 sm:px-10">
                <p className="eyebrow">Start here</p>
                <h2 className="font-display mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                  See the first 30 nights before you spend a dollar.
                </h2>
                <p className="mt-3 max-w-xl text-slate">
                  The 60-second quiz returns a draft Brand DNA, a recommended tier, and sample posts and ads for clubs, lounges, party buses, and event venues.
                </p>
                <Link href="/quiz/marketing/" className="btn-primary mt-6 inline-flex">
                  See Your Custom 30-Day Growth Plan Free →
                </Link>
                <p className="mt-3 text-sm text-slate">Takes 60 seconds · No credit card · Built around your business</p>
              </div>
              <div className="relative min-h-56 lg:min-h-[320px]">
                <img
                  src="/images/concert-crowd.jpg"
                  alt="A packed crowd with hands up under warm stage lights"
                  className="photo absolute inset-0 h-full w-full"
                />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <MobileCta />
    </>
  );
}
