import HomeLayoutC from "@/components/home/variants/home-c";
import { previewMetadata } from "@/components/home/variants/shared";

// /preview/home-c for a visitor outside India: proxy.ts rewrites here; the browser still shows /preview/home-c.
export const metadata = previewMetadata("C");

export default function Page() {
  return <HomeLayoutC currency="USD" />;
}
