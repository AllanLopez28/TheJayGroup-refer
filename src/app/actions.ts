"use server";

import { deliverReferral } from "@/lib/deliver-referral";
import { isOfferId, type OfferId } from "@/lib/offers";
import { readReferral, validateReferral, type ReferralErrors } from "@/lib/referral";

export type SubmitResult = { ok: true } | { ok: false; errors?: ReferralErrors };

export async function submitReferral(offerId: OfferId, data: FormData): Promise<SubmitResult> {
  // The browser sends this value, so it can be anything
  if (!isOfferId(offerId)) return { ok: false };

  const referral = readReferral(data);
  const errors = validateReferral(referral);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  try {
    await deliverReferral(referral, offerId);
    return { ok: true };
  } catch (error) {
    console.error("Referral not delivered:", error instanceof Error ? error.message : error);
    return { ok: false };
  }
}
