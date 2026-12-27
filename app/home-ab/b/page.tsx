import type { Metadata } from "next";
import { homeMetadata } from "@/app/home-view";
import HomeLayoutB from "@/components/home/variants/home-b";

// The live home page, variant B of the A/B test (owner, 27 Dec 2026). proxy.ts
// rewrites / here for visitors whose cf_home cookie is "b" (the browser keeps /,
// canonical stays /). A direct hit on /home-ab/b is redirected to /?home=b.
export const metadata: Metadata = homeMetadata;

export default function Page() {
  return <HomeLayoutB currency="INR" live />;
}
