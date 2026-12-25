export const BUSINESS_TYPES = [
  "Local Service / Brick & Mortar",
  "E-commerce / Online Brand",
  "Hospitality / Events",
  "B2B / Agency / SaaS",
  "Other",
] as const;

export const GOALS = [
  "More leads & booked calls",
  "More online sales",
  "Consistent social presence",
  "Lower ad costs / better ROAS",
] as const;

export const CHANNELS = [
  "Meta & Google Ads",
  "Instagram / TikTok / Social",
  "Email Marketing",
  "SEO & Blog Content",
] as const;

export const SPEND_BANDS = [
  "Under $500/mo",
  "$500–$2,000/mo",
  "$2,000–$5,000/mo",
  "$5,000+/mo",
] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number];
export type Goal = (typeof GOALS)[number];
export type Channel = (typeof CHANNELS)[number];
export type SpendBand = (typeof SPEND_BANDS)[number];
export type TierId = "starter" | "growth" | "scale";

export type QuizAnswers = {
  businessType: BusinessType;
  goal: Goal;
  channels: Channel[];
  spend: SpendBand;
  website: string;
  name: string;
  email: string;
  phone: string;
};

export type SampleIdea = {
  channel: string;
  title: string;
  body: string;
  image: string;
  alt: string;
};

export type QuizResult = {
  brandName: string;
  brandDna: string;
  tone: string;
  audience: string;
  offer: string;
  tier: TierId;
  tierName: string;
  tierPrice: string;
  tierReason: string;
  ideas: SampleIdea[];
};

export const TIERS: Record<
  TierId,
  { name: string; price: string; blurb: string }
> = {
  starter: {
    name: "Starter",
    price: "$499/mo",
    blurb: "Social and email on a weekly approval queue.",
  },
  growth: {
    name: "Growth",
    price: "$899/mo",
    blurb: "The full marketing department: ads, social, email, and SEO.",
  },
  scale: {
    name: "Scale",
    price: "$1,499/mo",
    blurb: "Daily output, unlimited ad variants, and weekly strategy check-ins.",
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\d\s.-]{7,24}$/;

export function normalizeWebsite(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withProtocol);
  } catch {
    return "";
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return "";
  if (!url.hostname.includes(".")) return "";
  if (url.username || url.password) return "";
  return url.toString().replace(/\/$/, "");
}

export function brandFromWebsite(website: string): string {
  if (!website) return "Your brand";
  try {
    const host = new URL(website).hostname.replace(/^www\./, "");
    const base = host.split(".")[0] ?? host;
    if (!/[-_]/.test(base)) return host;
    return base
      .split(/[-_]/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  } catch {
    return "Your brand";
  }
}

function includesChannel(channels: Channel[], channel: Channel): boolean {
  return channels.includes(channel);
}

export function recommendTier(answers: Pick<QuizAnswers, "channels" | "spend" | "businessType">): {
  tier: TierId;
  reason: string;
} {
  const wantsAds = includesChannel(answers.channels, "Meta & Google Ads");
  const wantsSeo = includesChannel(answers.channels, "SEO & Blog Content");
  const channelCount = answers.channels.length;
  const highSpend = answers.spend === "$5,000+/mo";
  const midSpend = answers.spend === "$2,000–$5,000/mo";

  if (highSpend || (midSpend && channelCount >= 3) || (answers.businessType === "Hospitality / Events" && highSpend)) {
    return {
      tier: "scale",
      reason:
        "Your spend and channel mix need daily creative, more ad variants, and a weekly strategy check-in.",
    };
  }

  if (wantsAds || wantsSeo || midSpend || answers.spend === "$500–$2,000/mo" || channelCount >= 3) {
    return {
      tier: "growth",
      reason:
        "You asked for paid acquisition or search, so Growth is the fit: ads, social, email, and SEO in one weekly queue.",
    };
  }

  return {
    tier: "starter",
    reason:
      "You want a consistent presence without a full ad program yet. Starter covers social, email, and phone approvals.",
  };
}

function dnaFor(type: BusinessType, goal: Goal): { tone: string; audience: string; offer: string } {
  switch (type) {
    case "Local Service / Brick & Mortar":
      return {
        tone: "Direct, local, and specific. Short sentences, real neighborhoods, no agency fluff.",
        audience: "Nearby customers who want a clear offer, a fast reply, and proof you show up.",
        offer:
          goal === "More leads & booked calls"
            ? "A same-week booking path: call, form, or tap-to-text."
            : "A reason to choose you this week, not a generic brand story.",
      };
    case "E-commerce / Online Brand":
      return {
        tone: "Product-first and visual. Benefits up front, proof close behind.",
        audience: "Shoppers comparing options on their phone, often from a Reel or a retargeting ad.",
        offer:
          goal === "More online sales"
            ? "A sharp product promise, a reason to buy now, and a clean path back to checkout."
            : "A recognizable product story that can run as an ad, a Reel, and an email.",
      };
    case "Hospitality / Events":
      return {
        tone: "Warm, sensory, and time-bound. Make the night feel easy to say yes to.",
        audience: "Locals and visitors deciding where to go this weekend.",
        offer: "A dated reason to book: a table, a ticket, a package, or a private event.",
      };
    case "B2B / Agency / SaaS":
      return {
        tone: "Calm and concrete. Outcomes, constraints, and the next step.",
        audience: "Operators who will not sit through a vague brand film.",
        offer:
          goal === "More leads & booked calls"
            ? "A specific problem, a credible proof point, and a 15-minute call."
            : "A clear category position and a weekly drumbeat that stays on-message.",
      };
    default:
      return {
        tone: "Plainspoken and on-brand. We lock the voice from your site before anything ships.",
        audience: "The people already looking for what you sell.",
        offer: "One primary offer, repeated cleanly across ads, social, email, and search.",
      };
  }
}

function ideasFor(answers: QuizAnswers, brandName: string): SampleIdea[] {
  const site = answers.website ? brandFromWebsite(answers.website) : brandName;
  const type = answers.businessType;
  const goal = answers.goal;

  if (type === "Local Service / Brick & Mortar") {
    return [
      {
        channel: "Meta ad",
        title: `${site}: booked this week`,
        body: `A 15-second ad with the neighborhood, the job, and one CTA: “Get a time this week.” Built for ${goal.toLowerCase()}.`,
        image: "/images/founder-shop.jpg",
        alt: "A shop owner smiling with a customer at checkout",
      },
      {
        channel: "Instagram Reel",
        title: "Before the truck leaves",
        body: "A phone-shot Reel of the work in progress, captioned with the service area and a booking link.",
        image: "/images/retail-smile.jpg",
        alt: "A customer paying with a phone at a local shop counter",
      },
      {
        channel: "Email",
        title: "You asked. Here’s the next step.",
        body: "A short follow-up for people who called or filled the form and have not booked yet.",
        image: "/images/bakery-counter.jpg",
        alt: "A bakery display case used as a follow-up email header",
      },
    ];
  }

  if (type === "E-commerce / Online Brand") {
    return [
      {
        channel: "Meta ad",
        title: `${site} hero product, one promise`,
        body: "A product ad that leads with the outcome, the price or offer, and a single shop-now button.",
        image: "/images/product-watch.jpg",
        alt: "A product watch photographed for a shop-now ad",
      },
      {
        channel: "Reel",
        title: "Three ways customers use it",
        body: "A fast cut of real use cases, written to stop the scroll and send people to the product page.",
        image: "/images/boutique-rack.jpg",
        alt: "A boutique rack of new arrivals styled as a Reel still",
      },
      {
        channel: "Email",
        title: "Checkout stalled",
        body: "An abandoned-checkout note with the product, the objection, and a clean return link. No fake urgency.",
        image: "/images/storefront.jpg",
        alt: "A clothing boutique interior used in a checkout follow-up email",
      },
    ];
  }

  if (type === "Hospitality / Events") {
    return [
      {
        channel: "Meta ad",
        title: "This weekend at " + site,
        body: "A dated ad with the room, the menu or lineup, and a reserve button.",
        image: "/images/brunch-table.jpg",
        alt: "A plated dinner used as a weekend Meta ad creative",
      },
      {
        channel: "Carousel",
        title: "The night, in five frames",
        body: "Arrival, the room, the plate or the stage, a guest moment, and how to book.",
        image: "/images/restaurant-room.jpg",
        alt: "A restaurant dining room used in a five-frame carousel",
      },
      {
        channel: "Email",
        title: "Tables left for Saturday",
        body: "A short note to past guests with the date, the offer, and a booking link.",
        image: "/images/cocktail-bar.jpg",
        alt: "A warmly lit bar used as an email campaign header",
      },
    ];
  }

  if (type === "B2B / Agency / SaaS") {
    return [
      {
        channel: "LinkedIn / Meta ad",
        title: `${site}: the expensive weekly leak`,
        body: "An ad that names the operational problem, the cost of leaving it alone, and a call CTA.",
        image: "/images/analytics-desk.jpg",
        alt: "A laptop showing campaign analytics on a desk",
      },
      {
        channel: "Carousel",
        title: "How a week with us actually runs",
        body: "Five slides: the mess, the workflow, the approval step, the output, and the call.",
        image: "/images/marketing-meeting.jpg",
        alt: "A team mapping a weekly marketing plan on a wall of notes",
      },
      {
        channel: "Email",
        title: "After the demo request",
        body: "A three-note sequence: confirm the call, send one proof point, and recap what you will cover.",
        image: "/images/laptop-work.jpg",
        alt: "Hands pointing at a laptop during a follow-up after a demo request",
      },
    ];
  }

  return [
    {
      channel: "Ad",
      title: `${site} offer, said plainly`,
      body: `One ad built around ${goal.toLowerCase()}, with a single next step.`,
      image: "/images/cafe-latte.jpg",
      alt: "Friends raising coffee cups, styled as an ad still",
    },
    {
      channel: "Social",
      title: "A week of posts in your voice",
      body: "Three posts that explain the offer, show the work, and invite a reply.",
      image: "/images/florist-shop.jpg",
      alt: "A hand-tied bouquet used as a social post photo",
    },
    {
      channel: "Email",
      title: "The follow-up you never send",
      body: "A short campaign for people who already raised a hand.",
      image: "/images/bakery-bread.jpg",
      alt: "Fresh bakery loaves used as an email header photo",
    },
  ];
}

export function buildQuizResult(answers: QuizAnswers): QuizResult {
  const brandName = brandFromWebsite(answers.website);
  const dna = dnaFor(answers.businessType, answers.goal);
  const recommendation = recommendTier(answers);
  const tier = TIERS[recommendation.tier];
  const siteBit = answers.website
    ? `We will read ${new URL(answers.website).hostname.replace(/^www\./, "")} on the strategy call and lock the live Brand DNA from the actual site.`
    : "You skipped the website for now. We will build Brand DNA from a short call and whatever assets you already have.";

  return {
    brandName,
    brandDna: `${brandName} reads as a ${answers.businessType.toLowerCase()} brand with a 90-day goal of ${answers.goal.toLowerCase()}. ${siteBit}`,
    tone: dna.tone,
    audience: dna.audience,
    offer: dna.offer,
    tier: recommendation.tier,
    tierName: tier.name,
    tierPrice: tier.price,
    tierReason: recommendation.reason,
    ideas: ideasFor(answers, brandName),
  };
}

export function parseQuizPayload(input: unknown): { ok: true; answers: QuizAnswers } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "Send the quiz answers as JSON." };
  const body = input as Record<string, unknown>;

  const businessType = body.businessType;
  const goal = body.goal;
  const spend = body.spend;
  const channels = body.channels;
  const websiteRaw = typeof body.website === "string" ? body.website : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";

  if (!BUSINESS_TYPES.includes(businessType as BusinessType)) {
    return { ok: false, error: "Choose a business type." };
  }
  if (!GOALS.includes(goal as Goal)) return { ok: false, error: "Choose a goal." };
  if (!SPEND_BANDS.includes(spend as SpendBand)) return { ok: false, error: "Choose a spend range." };
  if (!Array.isArray(channels) || channels.length === 0) {
    return { ok: false, error: "Choose at least one channel." };
  }
  const cleanChannels = channels.filter((channel): channel is Channel =>
    CHANNELS.includes(channel as Channel),
  );
  if (cleanChannels.length !== channels.length) return { ok: false, error: "Choose channels from the list." };

  const website = websiteRaw.trim() ? normalizeWebsite(websiteRaw) : "";
  if (websiteRaw.trim() && !website) return { ok: false, error: "Enter a valid website URL, or skip this step." };
  if (name.length < 1 || name.length > 80) return { ok: false, error: "Enter your name." };
  if (!EMAIL_RE.test(email) || email.length > 120) return { ok: false, error: "Enter a valid email." };
  if (!PHONE_RE.test(phone)) return { ok: false, error: "Enter a valid phone number." };

  return {
    ok: true,
    answers: {
      businessType: businessType as BusinessType,
      goal: goal as Goal,
      channels: cleanChannels,
      spend: spend as SpendBand,
      website,
      name,
      email,
      phone,
    },
  };
}

export function parseBookingPayload(
  input: unknown,
): { ok: true; name: string; email: string; phone: string; tier: string; note: string } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "Send the booking as JSON." };
  const body = input as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const tier = typeof body.tier === "string" ? body.tier.trim().slice(0, 40) : "";
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 500) : "";

  if (name.length < 1 || name.length > 80) return { ok: false, error: "Enter your name." };
  if (!EMAIL_RE.test(email) || email.length > 120) return { ok: false, error: "Enter a valid email." };
  if (phone && !PHONE_RE.test(phone)) return { ok: false, error: "Enter a valid phone number." };

  return { ok: true, name, email, phone, tier, note };
}
