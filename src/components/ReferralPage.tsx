import Image from "next/image";
import { ReferralEnvelope } from "@/components/ReferralEnvelope";
import { RotatingWord } from "@/components/RotatingWord";
import { offers, type OfferId } from "@/lib/offers";
import { site } from "@/lib/site";

/** The whole referral page. Every offer shares it; only the reward changes. */
export function ReferralPage({ offerId }: { offerId: OfferId }) {
  const { amount, amountOnly } = offers[offerId];

  return (
    <>
      <header>
        <div className="bar">
          <Image src="/images/logo.webp" alt={site.name} width={480} height={259} priority unoptimized />
        </div>
      </header>

      <main className="hero">
        <svg className="fold" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="fold-fill" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#263759" />
              <stop offset="1" stopColor="#21304e" />
            </linearGradient>
          </defs>
          <path className="fold-bottom" d="M0 100 46 56 54 56 100 100Z" fill="#1e2c48" />
          <path className="fold-top" d="M0 0H100L53 64Q50 68 47 64Z" fill="url(#fold-fill)" />
        </svg>

        <div className="grid">
          <div>
            <h1 aria-label={site.title}>
              <span aria-hidden="true">
                Refer
                <RotatingWord />
              </span>
            </h1>
            <p className="lead">
              Good people make great neighbors. Introduce us to someone who’d love to live here.
            </p>
            {amountOnly ? (
              <p className="offer amount-only">{amount}</p>
            ) : (
              <dl className="offer">
                <div>
                  <dt>{amount}</dt>
                  <dd>gift card</dd>
                </div>
                <div>
                  <dt>+$200</dt>
                  <dd>
                    more
                    <small>If they move in 7 days before you move out</small>
                  </dd>
                </div>
              </dl>
            )}
          </div>

          <ReferralEnvelope offerId={offerId} />
        </div>
      </main>

      <footer>
        <div>
          <a href={site.accommodationsNotice.href} target="_blank" rel="noopener noreferrer">
            {site.accommodationsNotice.label}
          </a>
          <p>
            {site.copyright} <a href={site.phoneHref}>{site.phone}</a>
          </p>
        </div>
      </footer>
    </>
  );
}
