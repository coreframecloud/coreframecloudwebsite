import type { Metadata } from "next";
import GuideView, { guideMetadata, guideStaticParams } from "@/app/guides/[slug]/view";

// /guides/<slug> for a visitor outside India: proxy.ts rewrites to this path,
// so the browser (and the canonical) stay on the public URL.
export function generateStaticParams() {
  return guideStaticParams();
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return guideMetadata(slug);
}

export default async function GuidePageUsd({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <GuideView slug={slug} currency="USD" />;
}
