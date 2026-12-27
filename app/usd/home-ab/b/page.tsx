import type { Metadata } from "next";
import { homeMetadata } from "@/app/home-view";
import HomeLayoutB from "@/components/home/variants/home-b";

// Variant B of the home A/B test for visitors outside India (proxy.ts).
export const metadata: Metadata = homeMetadata;

export default function Page() {
  return <HomeLayoutB currency="USD" live />;
}
