import { ReferralPage } from "@/components/ReferralPage";
import { offerMetadata } from "@/lib/offer-metadata";

export const metadata = offerMetadata("amount-1000");

export default function Refer3Page() {
  return <ReferralPage offerId="amount-1000" />;
}
