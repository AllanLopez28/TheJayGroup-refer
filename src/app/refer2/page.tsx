import { ReferralPage } from "@/components/ReferralPage";
import { offerMetadata } from "@/lib/offer-metadata";

export const metadata = offerMetadata("gift-card-500");

export default function Refer2Page() {
  return <ReferralPage offerId="gift-card-500" />;
}
