import EducationView, { educationMetadata } from "./view";

// Visitors outside India are rewritten to /usd/education by proxy.ts.
export const metadata = educationMetadata;

export default function EducationPage() {
  return <EducationView currency="INR" />;
}
