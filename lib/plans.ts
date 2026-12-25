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
      "Social media (12 posts/mo) + 2 email campaigns/mo + Brand DNA setup + weekly 1-tap phone approvals.",
    points: [
      "12 social posts each month",
      "2 email campaigns each month",
      "Brand DNA setup",
      "Weekly 1-tap phone approvals",
    ],
    blurb: "Social and email on a weekly approval queue.",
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
      "Full marketing department—Meta/Google ad creative & management, 20+ social posts/mo, email flows & campaigns, 4 SEO blog posts/mo, and weekly performance recaps.",
    points: [
      "Meta & Google ad creative and management",
      "20+ social posts each month",
      "Email flows and campaigns",
      "4 SEO blog posts each month",
      "Weekly performance recaps",
    ],
    blurb: "The full marketing department: ads, social, email, and SEO.",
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
      "Multi-location or high-growth brands—unlimited ad variants, daily social, full lifecycle email/SMS, weekly strategy check-ins, priority turnaround.",
    points: [
      "Unlimited ad variants",
      "Daily social",
      "Full lifecycle email and SMS",
      "Weekly strategy check-ins",
      "Priority turnaround",
    ],
    blurb: "Daily output, unlimited ad variants, and weekly strategy check-ins.",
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
