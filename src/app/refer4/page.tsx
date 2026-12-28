import { ReferralPage } from "@/components/ReferralPage";
import { offerMetadata } from "@/lib/offer-metadata";

export const metadata = offerMetadata("amount-500");

export default function Refer4Page() {
  return <ReferralPage offerId="amount-500" />;
}
