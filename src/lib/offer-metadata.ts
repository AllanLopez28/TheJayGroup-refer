import type { Metadata } from "next";
import { offers, type OfferId } from "@/lib/offers";
import { site } from "@/lib/site";

/** Title, description and link preview of a referral page. */
export function offerMetadata(offerId: OfferId): Metadata {
  const { amount, amountOnly, path } = offers[offerId];
  const title = `${site.title} | ${site.name}`;
  const description = amountOnly
    ? "Introduce us to someone who’d love to live here."
    : `Introduce us to someone who’d love to live here and get a ${amount} gift card.`;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      siteName: site.name,
      title,
      description,
      url: path,
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: site.name }],
    },
    twitter: { card: "summary_large_image" },
  };
}
