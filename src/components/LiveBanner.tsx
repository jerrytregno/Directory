import { LiveBannerBar } from "@/components/LiveBannerBar";
import { approvedListingCount } from "@/lib/queries";

export async function LiveBanner() {
  const approved = await approvedListingCount();
  return <LiveBannerBar approved={approved} />;
}
