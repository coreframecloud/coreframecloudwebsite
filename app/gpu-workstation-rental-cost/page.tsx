import type { Metadata } from "next";
import RentalCostView, { rentalCostMetadata } from "./view";

// Visitors outside India are rewritten to /usd/gpu-workstation-rental-cost by proxy.ts.
export const metadata: Metadata = rentalCostMetadata();

export default function Page() {
  return <RentalCostView currency="INR" />;
}
