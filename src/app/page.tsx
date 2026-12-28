import { ReferralPage } from "@/components/ReferralPage";
import { offerMetadata } from "@/lib/offer-metadata";

export const metadata = offerMetadata("gift-card-1000");

export default function ReferPage() {
  return <ReferralPage offerId="gift-card-1000" />;
}
