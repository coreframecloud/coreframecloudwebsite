import EducationView, { educationMetadata } from "@/app/education/view";

// /education for a visitor outside India: proxy.ts rewrites to this path, so
// the browser (and the canonical) stay on /education. A direct hit on
// /usd/education is redirected by proxy.ts.
export const metadata = educationMetadata;

export default function EducationPageUsd() {
  return <EducationView currency="USD" />;
}
