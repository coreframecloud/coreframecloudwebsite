import type { Metadata } from "next";
import { homeMetadata } from "@/app/home-view";
import HomeLayoutA from "@/components/home/variants/home-a";

// Variant A of the home A/B test for visitors outside India (proxy.ts).
export const metadata: Metadata = homeMetadata;

export default function Page() {
  return <HomeLayoutA currency="USD" live />;
}
