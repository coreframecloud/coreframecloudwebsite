import HomeLayoutB from "@/components/home/variants/home-b";
import { previewMetadata } from "@/components/home/variants/shared";

// /preview/home-b for a visitor outside India: proxy.ts rewrites here; the browser still shows /preview/home-b.
export const metadata = previewMetadata("B");

export default function Page() {
  return <HomeLayoutB currency="USD" />;
}
