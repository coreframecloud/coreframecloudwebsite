import type { Metadata } from "next";
import GuideView, { guideMetadata, guideStaticParams } from "./view";

// Visitors outside India are rewritten to /usd/guides/<slug> by proxy.ts.
export function generateStaticParams() {
  return guideStaticParams();
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return guideMetadata(slug);
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <GuideView slug={slug} currency="INR" />;
}
