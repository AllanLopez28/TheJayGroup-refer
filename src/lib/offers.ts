// One entry per referral page. The amount shows on the page and `label` marks the email that is sent.
// amountOnly: the page shows just the figure, without "gift card" or the extra $200.
export const offers = {
  "gift-card-1000": { path: "/", amount: "$1,000", amountOnly: false, label: "$1,000 gift card" },
  "gift-card-500": { path: "/refer2", amount: "$500", amountOnly: false, label: "$500 gift card" },
  "amount-1000": { path: "/refer3", amount: "$1,000", amountOnly: true, label: "$1,000 amount only" },
  "amount-500": { path: "/refer4", amount: "$500", amountOnly: true, label: "$500 amount only" },
} as const;

export type OfferId = keyof typeof offers;

export const isOfferId = (value: unknown): value is OfferId =>
  typeof value === "string" && Object.hasOwn(offers, value);
