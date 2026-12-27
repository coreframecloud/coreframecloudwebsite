import type { Metadata } from "next";
import WarmUpView, { warmUpMetadata } from "./warm-up-view";

// Visitors outside India are rewritten to /usd/warm-up by proxy.ts.
export async function generateMetadata(): Promise<Metadata> {
  return warmUpMetadata("INR");
}

export default function WarmUpPage() {
  return <WarmUpView currency="INR" />;
}
