import type { Metadata } from "next";
import RentalCostView, { rentalCostMetadata } from "@/app/gpu-workstation-rental-cost/view";

// /gpu-workstation-rental-cost for a visitor outside India: proxy.ts rewrites to this path, so the
// browser still shows /gpu-workstation-rental-cost (and canonical stays /gpu-workstation-rental-cost).
export const metadata: Metadata = rentalCostMetadata();

export default function PageUsd() {
  return <RentalCostView currency="USD" />;
}
