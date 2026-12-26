export type PlanId = "starter" | "growth" | "scale";

export type Plan = {
  id: PlanId;
  name: string;
  introPrice: string;
  regularPrice: string;
  featured: boolean;
  checkoutUrl: string;
  summary: string;
  points: string[];
  blurb: string;
};

export const INTRO_OFFER_LABEL = "Founding intro rate";
export const INTRO_MONTHS = 3;
export const FOUNDING_BADGE = "First 10 Founding Clients — 90-Day Intro Rate";
export const FOUNDING_SUBHEAD =
  "Prove it in 90 days. Try BrandOS at our founding intro rate, see the rankings, content, and leads yourself—month-to-month, cancel anytime before month 4.";

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    introPrice: "$199",
    regularPrice: "$499",
    featured: false,
    checkoutUrl:
      "https://buy.stripe.com/cNi9AT1JW80lfZxgl5bZe00?prefilled_promo_code=STARTER199",
    summary:
      "Website Grader audit & SEO fixes + Google Search Console & GA4 setup + local directory listings + automated review responses + monthly ranking report.",
    points: [
      "Website Grader audit & technical SEO fixes",
      "Google Search Console & GA4 tracking setup",
      "Local directory & listing optimization",
      "Automated review responses",
      "Monthly ranking, traffic & leads report",
    ],
    blurb: "Local visibility, technical SEO fixes, and reputation on autopilot.",
  },
  {
    id: "growth",
    name: "Growth",
    introPrice: "$399",
    regularPrice: "$899",
    featured: true,
    checkoutUrl:
      "https://buy.stripe.com/4gMcN53S45Sd28H1qbbZe01?prefilled_promo_code=GROWTH399",
    summary:
      "Everything in Starter + 2 local SEO pages/blog posts per month + automated email follow-ups & campaigns + 4–8 social posts/mo + weekly & monthly ranking reports.",
    points: [
      "Everything in Starter",
      "2 local SEO blog posts or landing pages/mo",
      "Automated email follow-ups & campaigns",
      "4–8 social posts each month",
      "Weekly & monthly ranking and performance reports",
    ],
    blurb: "SEO content, automated email follow-ups, social posts, and weekly ranking reports.",
  },
  {
    id: "scale",
    name: "Scale",
    introPrice: "$699",
    regularPrice: "$1,499",
    featured: false,
    checkoutUrl:
      "https://buy.stripe.com/5kQcN588k4O94gPd8TbZe02?prefilled_promo_code=SCALE699",
    summary:
      "Everything in Growth + Google & Meta Ads setup & management + call tracking & lead-capture optimization + full email/SMS flows + 12+ social posts/mo + bi-weekly strategy check-ins.",
    points: [
      "Everything in Growth",
      "Google & Meta Ads setup, management & creative testing",
      "Call tracking, booking form & lead-alert optimization",
      "Full automated email & SMS follow-up flows",
      "12+ social posts/mo across IG, TikTok & YouTube",
      "Bi-weekly strategy check-ins & priority turnaround",
    ],
    blurb:
      "Full-service growth with Google & Meta Ads, call tracking, email/SMS flows, and priority support.",
  },
];

export const PLANS_BY_ID: Record<PlanId, Plan> = {
  starter: PLANS[0],
  growth: PLANS[1],
  scale: PLANS[2],
};

export function formatPlanPrice(plan: Plan): string {
  return `${plan.introPrice}/mo for your first ${INTRO_MONTHS} months, then ${plan.regularPrice}/mo — cancel anytime`;
}
