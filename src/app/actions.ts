"use server";

import { deliverReferral } from "@/lib/deliver-referral";
import { readReferral, validateReferral, type ReferralErrors } from "@/lib/referral";

export type SubmitResult = { ok: true } | { ok: false; errors?: ReferralErrors };

export async function submitReferral(data: FormData): Promise<SubmitResult> {
  const referral = readReferral(data);
  const errors = validateReferral(referral);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  try {
    await deliverReferral(referral);
    return { ok: true };
  } catch (error) {
    console.error("Referral not delivered:", error instanceof Error ? error.message : error);
    return { ok: false };
  }
}
