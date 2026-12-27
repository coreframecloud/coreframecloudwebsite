import type { Metadata } from "next";
import { homeMetadata } from "@/app/home-view";
import HomeLayoutA from "@/components/home/variants/home-a";

// The live home page, variant A of the A/B test (owner, 27 Dec 2026). proxy.ts
// rewrites / here for visitors whose cf_home cookie is "a" (the browser keeps /,
// canonical stays /). A direct hit on /home-ab/a is redirected to /?home=a.
export const metadata: Metadata = homeMetadata;

export default function Page() {
  return <HomeLayoutA currency="INR" live />;
}
