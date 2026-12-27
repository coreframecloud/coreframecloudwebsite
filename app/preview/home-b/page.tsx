import HomeLayoutB from "@/components/home/variants/home-b";
import { previewMetadata } from "@/components/home/variants/shared";

// A home layout under review (27 Dec 2026): noindex, not in the sitemap. Visitors outside India
// are rewritten to /usd/preview/home-b by proxy.ts (lib/page-policy.ts PAGE_PATTERNS).
export const metadata = previewMetadata("B");

export default function Page() {
  return <HomeLayoutB currency="INR" />;
}
