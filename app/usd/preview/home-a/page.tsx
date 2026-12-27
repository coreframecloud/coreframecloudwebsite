import HomeLayoutA from "@/components/home/variants/home-a";
import { previewMetadata } from "@/components/home/variants/shared";

// /preview/home-a for a visitor outside India: proxy.ts rewrites here; the browser still shows /preview/home-a.
export const metadata = previewMetadata("A");

export default function Page() {
  return <HomeLayoutA currency="USD" />;
}
