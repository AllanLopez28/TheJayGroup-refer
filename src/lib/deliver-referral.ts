import { offers, type OfferId } from "@/lib/offers";
import type { Referral } from "@/lib/referral";
import { site } from "@/lib/site";

const RESEND_URL = "https://api.resend.com/emails";
// Resend's shared address. It only delivers to the inbox that owns the Resend account.
const DEFAULT_FROM = `${site.name} Referrals <onboarding@resend.dev>`;

const oneLine = (value: string) => value.replace(/\s+/g, " ");

function buildEmail(referral: Referral, offerId: OfferId) {
  const { giftCard, path } = offers[offerId];
  const { referredName, referredPhone, referredEmail, referrerName, referrerApartment } = referral;
  const received = new Date().toLocaleString("en-US", {
    timeZone: "America/New_York",
    dateStyle: "long",
    timeStyle: "short",
  });

  return {
    from: process.env.REFERRALS_FROM || DEFAULT_FROM,
    to: [process.env.REFERRALS_TO || site.referralsEmail],
    subject: oneLine(`[${giftCard} gift card] New referral: ${referredName}`),
    // Answering the email writes to the person who was referred.
    ...(referredEmail && { reply_to: referredEmail }),
    text: [
      `OFFER: ${giftCard} GIFT CARD`,
      `Sent from page: ${path}`,
      "",
      "REFERRED PERSON",
      `Name: ${oneLine(referredName)}`,
      `Phone: ${oneLine(referredPhone) || "Not given"}`,
      `Email: ${referredEmail || "Not given"}`,
      "",
      "REFERRED BY",
      `Name: ${oneLine(referrerName)}`,
      `Apartment: ${oneLine(referrerApartment)}`,
      "",
      `Received ${received} (New York time)`,
    ].join("\n"),
  };
}

/** Emails a valid referral to The Jay Group. Throws when it could not be sent. */
export async function deliverReferral(referral: Referral, offerId: OfferId): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set");

  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(buildEmail(referral, offerId)),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`Resend answered ${response.status}: ${await response.text()}`);
  }
}
