import type { Metadata } from "next";
import WarmUpView, { warmUpMetadata } from "@/app/warm-up/warm-up-view";

// /warm-up for a visitor outside India: proxy.ts rewrites here; the browser still shows /warm-up.
export async function generateMetadata(): Promise<Metadata> {
  return warmUpMetadata("USD");
}

export default function WarmUpPageUsd() {
  return <WarmUpView currency="USD" />;
}
