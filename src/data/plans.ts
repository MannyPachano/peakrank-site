/**
 * The two services, defined once and rendered by PricingPlans.astro on the
 * home page (summary) and /pricing (full).
 *
 * Keep the three-way split: what the price buys (included), genuinely optional
 * extras (addOns, never shown with a checkmark), and what is not part of it
 * (notIncluded), so nothing reads as a hidden fee at the quote stage.
 */
export interface Plan {
  id: string;
  name: string;
  tagline: string;
  price: string;
  /** Rendered small, next to the price. */
  priceUnit: string;
  /** Rendered under the price block. */
  priceNote: string;
  /** What the price actually buys. */
  included: string[];
  /** Genuinely optional, genuinely extra cost. Never shown with a checkmark. */
  addOns: string[];
  /** Explicitly not part of this plan. */
  notIncluded: string[];
  badge?: string;
  featured?: boolean;
  /** Small line above the price, e.g. "Starting at". Omitted when absent. */
  priceLabel?: string;
  /**
   * The free offer this service leads with. Both cards now point at the free
   * SEO review: the free homepage mockup it replaced was retired in December
   * 2026, so there is no second free offer to send website buyers to.
   */
  ctaLabel: string;
  ctaHref: string;
}

export const plans: Plan[] = [
  {
    id: "seo",
    priceLabel: "Starting at",
    ctaLabel: "Get A Free SEO Review",
    ctaHref: "/free-local-seo-review",
    name: "Local SEO",
    tagline: "Four month minimum. Full refund if the agreed targets are not met.",
    price: "$799",
    priceUnit: "per month",
    priceNote: "For the first 4 months. After that, the same SEO work continues at $399 a month, or you can stop.",
    included: [
      "Targets agreed in writing before work starts",
      "Google Business Profile optimization",
      "On-page SEO and service area pages",
      "A website rebuild when the work calls for one, at no extra cost",
      "Local citations and link building",
      "A monthly report measured against the targets",
    ],
    addOns: [],
    notIncluded: [],
  },
  {
    id: "website",
    ctaLabel: "Get A Free SEO Review",
    ctaHref: "/free-local-seo-review",
    name: "Website Redesign",
    tagline: "Priced per designed page. A 5 page site is $400.",
    price: "$80",
    priceUnit: "per page",
    priceNote: "50% to start, 50% at launch. Full refund if you are not satisfied with the design.",
    included: [
      "A custom design for every page",
      "Unlimited design revisions until you approve",
      "A custom editor so you can change text and photos yourself",
      "One month of unlimited support after launch",
      "Fast static build with no plugins to keep updated",
      "Set up in a hosting account you own",
    ],
    addOns: [],
    notIncluded: [
      "Hosting fees, paid to the host directly (most small business sites fit a free plan)",
      "Domain registration",
    ],
  },
];
