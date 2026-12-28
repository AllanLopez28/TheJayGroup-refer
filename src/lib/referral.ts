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

export const emptyReferral = Object.fromEntries(referralFields.map((field) => [field, ""])) as Referral;

export function readReferral(data: FormData): Referral {
  const read = (field: ReferralField) => {
    const value = data.get(field);
    return typeof value === "string" ? value.trim() : "";
  };
  return Object.fromEntries(referralFields.map((field) => [field, read(field)])) as Referral;
}

// Characters that are wrong no matter what comes next, so the form can say so while typing.
const forbidden: Partial<Record<ReferralField, { pattern: RegExp; message: string }>> = {
  referredName: { pattern: /[\d@<>]/, message: "Use letters only." },
  referredPhone: { pattern: /[^\d\s()+.-]/, message: "Use numbers only." },
  referredEmail: { pattern: /\s/, message: "An email can’t have spaces." },
  referrerName: { pattern: /[\d@<>]/, message: "Use letters only." },
  referrerApartment: { pattern: /[^\p{L}\d\s#./-]/u, message: "Remove the symbol." },
};

export function findForbidden(field: ReferralField, value: string): string | undefined {
  const rule = forbidden[field];
  return rule?.pattern.test(value) ? rule.message : undefined;
}

const letters = (value: string) => value.match(/\p{L}/gu)?.length ?? 0;

function isPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (value.startsWith("+") && !digits.startsWith("1")) return digits.length >= 8 && digits.length <= 15;
  return digits.length === (digits.startsWith("1") ? 11 : 10);
}

function checkField(field: ReferralField, referral: Referral): string | undefined {
  const value = referral[field];
  switch (field) {
    case "referredName":
      if (!value) return "Enter the name of the person you’re referring.";
      return letters(value) < 2 ? "Enter their full name." : undefined;
    case "referredPhone":
      // Phone or email: one of the two is enough, but whatever is filled in must be valid.
      if (!value) return referral.referredEmail ? undefined : "Enter a phone or an email.";
      return isPhone(value) ? undefined : "Enter a 10-digit phone number.";
    case "referredEmail":
      return !value || /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(value) ? undefined : "Enter a valid email.";
    case "referrerName":
      if (!value) return "Enter your name.";
      return letters(value) < 2 ? "Enter your full name." : undefined;
    case "referrerApartment":
      if (!value) return "Enter your apartment.";
      return /[\p{L}\d]/u.test(value) ? undefined : "Enter your apartment.";
  }
}

export function validateReferral(referral: Referral): ReferralErrors {
  const errors: ReferralErrors = {};
  for (const field of referralFields) {
    const tooLong = referral[field].length > maxLength[field] ? "This is too long." : undefined;
    const error = findForbidden(field, referral[field]) ?? tooLong ?? checkField(field, referral);
    if (error) errors[field] = error;
  }
  return errors;
}

/** Writes a US number as (917) 555-0100 while it is typed. Leaves anything else as it is. */
export function formatPhone(value: string): string {
  if (/[^\d\s().-]/.test(value)) return value;
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("1") || digits.length > 10 || digits.length < 4) return value;
  const [area, prefix, line] = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)];
  return `(${area}) ${prefix}${line && `-${line}`}`;
}
