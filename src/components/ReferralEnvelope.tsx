"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FocusEvent, type FormEvent, type InputHTMLAttributes } from "react";
import { submitReferral } from "@/app/actions";
import type { OfferId } from "@/lib/offers";
import {
  emptyReferral,
  findForbidden,
  formatPhone,
  maxLength,
  readReferral,
  referralFields,
  validateReferral,
  type Referral,
  type ReferralErrors,
  type ReferralField,
} from "@/lib/referral";
import { site } from "@/lib/site";

// How long the letter, the flap and the seal take to close (see .sent in globals.css)
const SEAL_MS = 1600;

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  name: ReferralField;
  label: string;
  error?: string;
  valid?: boolean;
}

type Touched = Partial<Record<ReferralField, boolean>>;

const allTouched: Touched = Object.fromEntries(referralFields.map((field) => [field, true]));

const isField = (name: string): name is ReferralField => (referralFields as readonly string[]).includes(name);

function Field({ name, label, error, valid, ...input }: FieldProps) {
  return (
    <div className={`field ${name}`}>
      <label htmlFor={name}>{label}</label>
      <div className={`control ${valid ? "valid" : ""}`}>
        <input
          id={name}
          name={name}
          maxLength={maxLength[name]}
          aria-invalid={Boolean(error)}
          aria-describedby={`${name}-error`}
          {...input}
        />
        <svg className="check" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="m3 8.5 3.2 3.2L13 4.8" />
        </svg>
      </div>
      <p className="error" id={`${name}-error`} aria-live="polite">
        {error}
      </p>
    </div>
  );
}

export function ReferralEnvelope({ offerId }: { offerId: OfferId }) {
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);
  const [values, setValues] = useState<Referral>(emptyReferral);
  // Fields the person has already left, or all of them after trying to send
  const [touched, setTouched] = useState<Touched>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed" | "sent">("idle");
  const [last, setLast] = useState<Referral | null>(null);
  const sent = status === "sent";
  const errors = validateReferral(values);

  // Nobody is told a phone is incomplete while still typing it: errors wait until the field is
  // left. The exception is a character that can never be right, which shows at once.
  function visibleError(field: ReferralField) {
    const waitingForEmail =
      field === "referredPhone" && !values.referredPhone && !touched.referredEmail;
    if (touched[field] && !waitingForEmail) return errors[field];
    return findForbidden(field, values[field]);
  }

  const feedback = (field: ReferralField) => ({
    error: visibleError(field),
    valid: values[field] !== "" && !errors[field],
  });

  useEffect(() => {
    if (!sent) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => thanksRef.current?.focus({ preventScroll: true }), still ? 0 : SEAL_MS);
    return () => clearTimeout(timer);
  }, [sent]);

  function showErrors(found: ReferralErrors) {
    setTouched(allTouched);
    const first = referralFields.find((field) => found[field]);
    if (first) document.getElementById(first)?.focus();
  }

  function handleInput(event: FormEvent<HTMLFormElement>) {
    const input = event.target as HTMLInputElement;
    const typing = (event.nativeEvent as InputEvent).inputType?.startsWith("delete") !== true;
    const atEnd = input.type !== "tel" || input.selectionStart === input.value.length;
    if (input.type === "tel" && typing && atEnd) input.value = formatPhone(input.value);

    setValues(readReferral(new FormData(event.currentTarget)));
    if (status === "failed") setStatus("idle");
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    const { name } = event.target as unknown as HTMLInputElement;
    if (!sent && isField(name)) setTouched((previous) => ({ ...previous, [name]: true }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const data = new FormData(event.currentTarget);
    const referral = readReferral(data);
    const found = validateReferral(referral);
    setValues(referral);
    if (Object.keys(found).length > 0) return showErrors(found);

    setStatus("sending");
    const result = await submitReferral(offerId, data).catch(() => ({ ok: false as const, errors: undefined }));
    if (result.ok) {
      setLast(referral);
      setStatus("sent");
      setValues(emptyReferral);
      setTouched({});
      formRef.current?.reset();
    } else if (result.errors) {
      setStatus("idle");
      showErrors(result.errors);
    } else {
      setStatus("failed");
    }
  }

  function startAgain() {
    setStatus("idle");
    // The form is inert until React removes the attribute
    requestAnimationFrame(() => document.getElementById("referredName")?.focus({ preventScroll: true }));
  }

  return (
    <div className={`envelope ${sent ? "sent" : ""} ${last ? "" : "intro"}`}>
      <svg className="flap" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 100 40 10Q50 -12.5 60 10L100 100Z" fill="#f1ebe6" />
        <path d="M7 100 42 19Q50 .5 58 19L93 100Z" fill="#645239" />
      </svg>

      <div className="slot">
        <form
          ref={formRef}
          className="letter"
          onSubmit={handleSubmit}
          onInput={handleInput}
          onBlur={handleBlur}
          inert={sent}
          aria-labelledby="form-title"
          noValidate
        >
          <h2 id="form-title">
            Introduce <em>someone</em>
          </h2>
          <div className="fields">
            <Field name="referredName" label="Who are you referring?" placeholder="Their full name" autoComplete="off" required {...feedback("referredName")} />
            <Field name="referredPhone" label="Their phone" type="tel" placeholder="(000) 000-0000" autoComplete="off" {...feedback("referredPhone")} />
            <Field name="referredEmail" label="Their email" type="email" placeholder="name@email.com" autoComplete="off" {...feedback("referredEmail")} />
            <Field name="referrerName" label="Your name" placeholder="Your full name" autoComplete="name" required {...feedback("referrerName")} />
            <Field name="referrerApartment" label="Your apartment" placeholder="4B" autoComplete="off" required {...feedback("referrerApartment")} />
          </div>
          <p className="error failed" role="alert">
            {status === "failed" && (
              <>
                We couldn’t send your referral. Try again or call <a href={site.phoneHref}>{site.phone}</a>.
              </>
            )}
          </p>
          {/* Pressing it must not blur the field first: an error appearing would move the button away */}
          <button
            className="button"
            aria-disabled={status === "sending"}
            onMouseDown={(event) => event.preventDefault()}
          >
            {status === "sending" ? "Sending" : "Send referral"}
            <svg viewBox="0 0 16 10" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M0 5h15M11 1l4 4-4 4" />
            </svg>
          </button>
        </form>
      </div>

      <svg className="pocket" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id="paper" width="48" height="48" patternUnits="userSpaceOnUse">
            <image href="/images/paper.webp" width="48" height="48" preserveAspectRatio="none" />
          </pattern>
          <filter id="fold-shadow" x="-10%" y="-20%" width="120%" height="140%">
            <feDropShadow dx="0" dy="-.25" stdDeviation=".55" floodColor="#5a4430" floodOpacity=".38" />
          </filter>
        </defs>
        <path d="M0 0 52 21 0 40Z" fill="#ece4de" />
        <path d="M100 0 48 21 100 40Z" fill="#e9e1da" />
        <path d="M0 40 46.5 18.6Q50 17 53.5 18.6L100 40Z" fill="#f3ede8" filter="url(#fold-shadow)" />
        <path className="grain" d="M0 0 50 20 100 0V40H0Z" fill="url(#paper)" />
      </svg>

      <svg className="flap-closed" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0 43 90Q50 104 57 90L100 0Z" fill="#f6f1ec" />
        <path className="grain" d="M0 0 43 90Q50 104 57 90L100 0Z" fill="url(#paper)" />
      </svg>

      <Image className="seal" src="/images/seal.webp" alt="" width={420} height={420} priority unoptimized />

      <div className="thanks">
        <h2 ref={thanksRef} tabIndex={-1}>
          Signed <em>and sealed</em>
        </h2>
        <p>{last && `Thank you, ${last.referrerName}. We have your referral for ${last.referredName}.`}</p>
        <button className="button outline" type="button" onClick={startAgain}>
          Refer someone else
        </button>
      </div>
    </div>
  );
}
