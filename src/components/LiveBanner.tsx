import { LiveBannerBar } from "@/components/LiveBannerBar";
import { toolsLaunched } from "@/lib/live-banner";
import { approvedListingCount } from "@/lib/queries";

export async function LiveBanner() {
  const approved = await approvedListingCount();
  return <LiveBannerBar tools={toolsLaunched(approved)} />;
}
