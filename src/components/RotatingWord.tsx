"use client";

import { useEffect, useState } from "react";
import { referralWords } from "@/lib/site";

const ROUNDS = 2;

/** "your friend", "your mom"… Two rounds, then it rests on the first word. Stops once the form is in use. */
export function RotatingWord() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let count = 0;
    const stop = () => {
      clearInterval(timer);
      document.removeEventListener("focusin", stop);
    };
    const timer = setInterval(() => {
      count += 1;
      setStep(count);
      if (count === referralWords.length * ROUNDS) stop();
    }, 1700);
    document.addEventListener("focusin", stop);
    return stop;
  }, []);

  return (
    <span className="word">
      <em key={step}>your {referralWords[step % referralWords.length]}</em>
    </span>
  );
}
