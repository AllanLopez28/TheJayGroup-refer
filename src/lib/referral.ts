// Fields and rules of the referral form. The browser and the server both use them.

export const referralFields = [
  "referredName",
  "referredPhone",
  "referredEmail",
  "referrerName",
  "referrerApartment",
] as const;

export type ReferralField = (typeof referralFields)[number];
export type Referral = Record<ReferralField, string>;
export type ReferralErrors = Partial<Record<ReferralField, string>>;

export const maxLength: Record<ReferralField, number> = {
  referredName: 80,
  referredPhone: 24,
  referredEmail: 120,
  referrerName: 80,
  referrerApartment: 12,
};

export function readReferral(data: FormData): Referral {
  const read = (field: ReferralField) => {
    const value = data.get(field);
    return typeof value === "string" ? value.trim() : "";
  };
  return Object.fromEntries(referralFields.map((field) => [field, read(field)])) as Referral;
}

export function validateReferral(referral: Referral): ReferralErrors {
  const errors: ReferralErrors = {};
  const { referredName, referredPhone, referredEmail, referrerName, referrerApartment } = referral;

  if (!referredName) errors.referredName = "Enter the name of the person you’re referring.";

  // One of the two is enough, but whatever is filled in must be valid.
  const digits = referredPhone.replace(/\D/g, "").length;
  if (!referredPhone && !referredEmail) errors.referredPhone = "Enter a phone or an email.";
  else if (referredPhone && (digits < 10 || digits > 15)) errors.referredPhone = "Enter a full phone number.";
  if (referredEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(referredEmail)) {
    errors.referredEmail = "Enter a valid email.";
  }

  if (!referrerName) errors.referrerName = "Enter your name.";
  if (!referrerApartment) errors.referrerApartment = "Enter your apartment.";

  for (const field of referralFields) {
    if (referral[field].length > maxLength[field]) errors[field] = "This is too long.";
  }
  return errors;
}
