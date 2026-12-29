import { ReferralPage } from "@/components/ReferralPage";
import { offerMetadata } from "@/lib/offer-metadata";

export const metadata = offerMetadata("amount-800");

export default function Refer3Page() {
  return <ReferralPage offerId="amount-800" />;
}
