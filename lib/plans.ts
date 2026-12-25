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

export const INTRO_OFFER_LABEL = "50% off intro";
export const INTRO_MONTHS = 3;

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    introPrice: "$199.50",
    regularPrice: "$399",
    featured: false,
    checkoutUrl:
      "https://buy.stripe.com/14A14n8x03dt3Bb9NJ1RC2C?prefilled_promo_code=INTRO50",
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
    introPrice: "$349.50",
    regularPrice: "$699",
    featured: true,
    checkoutUrl:
      "https://buy.stripe.com/28E00j8x03dtefPbVR1RC2D?prefilled_promo_code=INTRO50",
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
    introPrice: "$599.50",
    regularPrice: "$1,199",
    featured: false,
    checkoutUrl:
      "https://buy.stripe.com/bJeaEX4gK15l6Nn1hd1RC2E?prefilled_promo_code=INTRO50",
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
  return `${plan.introPrice}/mo for the first ${INTRO_MONTHS} months (${INTRO_OFFER_LABEL}, then ${plan.regularPrice}/mo)`;
}
