import PressView, { pressMetadata } from "@/app/press/view";

// /press for a visitor outside India: proxy.ts rewrites to this path.
export const metadata = pressMetadata;

export default function PressPageUsd() {
  return <PressView currency="USD" />;
}
