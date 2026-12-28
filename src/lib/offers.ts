// One entry per referral page. The amount shows on the page and marks the email that is sent.
export const offers = {
  "gift-card-1000": { giftCard: "$1,000", path: "/" },
  "gift-card-500": { giftCard: "$500", path: "/refer2" },
} as const;

export type OfferId = keyof typeof offers;

export const isOfferId = (value: unknown): value is OfferId =>
  typeof value === "string" && Object.hasOwn(offers, value);
