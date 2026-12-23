import Link from "next/link";
import { hubForPath } from "@/lib/guides";

/**
 * A spoke's link up to its hub (lib/guides.ts, hubForPath): "Part of the
 * guide: Architecture and interior rendering". Nothing for a page with no hub.
 */
export function GuideUpLink({ path, className = "" }: { path: string; className?: string }) {
  const hub = hubForPath(path);
  if (!hub) return null;
  return (
    <p className={`text-[14px] leading-6 ${className}`} data-cf-guide-link>
      Part of the guide:{" "}
      <Link
        href={`/guides/${hub.slug}`}
        data-cf-cta="guide_up"
        className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
      >
        {hub.name}
      </Link>
    </p>
  );
}
