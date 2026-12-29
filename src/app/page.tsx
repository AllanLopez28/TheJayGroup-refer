import { ReferralPage } from "@/components/ReferralPage";
import { offerMetadata } from "@/lib/offer-metadata";

export const metadata = offerMetadata("gift-card-800");

export default function ReferPage() {
  return <ReferralPage offerId="gift-card-800" />;
}
