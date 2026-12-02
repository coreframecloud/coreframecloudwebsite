import PressView, { pressMetadata } from "./view";

// Visitors outside India are rewritten to /usd/press by proxy.ts (the reel differs).
export const metadata = pressMetadata;

export default function PressPage() {
  return <PressView currency="INR" />;
}
