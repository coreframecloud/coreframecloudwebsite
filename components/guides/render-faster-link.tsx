import Link from "next/link";
import { renderFasterAnchors, SPEED_UP_PATH, WARM_UP_PATH } from "@/lib/render-faster";

/**
 * "Running out of time? <guide> · <warm-up>" on a page's related links
 * (lib/render-faster.ts). Nothing on the guide or the Warm-up page itself.
 */
export function RenderFasterLink({ path, className = "" }: { path: string; className?: string }) {
  const a = renderFasterAnchors(path, 1);
  if (!a) return null;
  return (
    <p className={`text-[14px] leading-6 ${className}`} data-cf-render-faster>
      <Link
        href={SPEED_UP_PATH}
        data-cf-cta="render_faster_guide"
        className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
      >
        {a.guide}
      </Link>
      <span aria-hidden="true"> · </span>
      <Link
        href={WARM_UP_PATH}
        data-cf-cta="render_faster_warmup"
        className="inline-flex min-h-11 items-center underline underline-offset-4"
      >
        {a.warmUp}
      </Link>
    </p>
  );
}
