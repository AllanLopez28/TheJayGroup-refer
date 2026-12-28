"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { submitReferral } from "@/app/actions";
import {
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
}

function Field({ name, label, error, ...input }: FieldProps) {
  return (
    <div className={`field ${name}`}>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        maxLength={maxLength[name]}
        aria-invalid={Boolean(error)}
        aria-describedby={`${name}-error`}
        {...input}
      />
      <p className="error" id={`${name}-error`}>
        {error}
      </p>
    </div>
  );
}

export function ReferralEnvelope() {
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);
  const [errors, setErrors] = useState<ReferralErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed" | "sent">("idle");
  const [last, setLast] = useState<Referral | null>(null);
  const sent = status === "sent";

  useEffect(() => {
    if (!sent) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => thanksRef.current?.focus({ preventScroll: true }), still ? 0 : SEAL_MS);
    return () => clearTimeout(timer);
  }, [sent]);

  function showErrors(next: ReferralErrors) {
    setErrors(next);
    const first = referralFields.find((field) => next[field]);
    if (first) document.getElementById(first)?.focus();
  }

  // Once a field shows an error, it clears as soon as the value is right.
  function handleInput(event: FormEvent<HTMLFormElement>) {
    if (Object.keys(errors).length === 0) return;
    const current = validateReferral(readReferral(new FormData(event.currentTarget)));
    setErrors(Object.fromEntries(Object.entries(current).filter(([field]) => errors[field as ReferralField])));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const data = new FormData(event.currentTarget);
    const referral = readReferral(data);
    const found = validateReferral(referral);
    if (Object.keys(found).length > 0) return showErrors(found);

    setErrors({});
    setStatus("sending");
    const result = await submitReferral(data).catch(() => ({ ok: false as const, errors: undefined }));
    if (result.ok) {
      setLast(referral);
      setStatus("sent");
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
          inert={sent}
          aria-labelledby="form-title"
          noValidate
        >
          <h2 id="form-title">
            Introduce <em>someone</em>
          </h2>
          <div className="fields">
            <Field name="referredName" label="Who are you referring?" placeholder="Their full name" autoComplete="off" required error={errors.referredName} />
            <Field name="referredPhone" label="Their phone" type="tel" placeholder="(000) 000-0000" autoComplete="off" error={errors.referredPhone} />
            <Field name="referredEmail" label="Their email" type="email" placeholder="name@email.com" autoComplete="off" error={errors.referredEmail} />
            <Field name="referrerName" label="Your name" placeholder="Your full name" autoComplete="name" required error={errors.referrerName} />
            <Field name="referrerApartment" label="Your apartment" placeholder="4B" autoComplete="off" required error={errors.referrerApartment} />
          </div>
          <p className="error failed" role="alert">
            {status === "failed" && (
              <>
                We couldn’t send your referral. Try again or call <a href={site.phoneHref}>{site.phone}</a>.
              </>
            )}
          </p>
          <button className="button" aria-disabled={status === "sending"}>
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
