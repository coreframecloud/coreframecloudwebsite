import Link from "next/link";
import { AccountLink } from "@/components/ui/account-link";

/**
 * A way forward in the middle of a long page (funnel review, owner approved
 * 30 Nov 2026): fewer than 1 in 10 blog and CFD visitors read past the first
 * screen and none reached sign-up, because the only button was at the end.
 * One line matched to the page and one button. Clicks are counted by
 * data-cf-cta (components/analytics/web-events.tsx).
 */
export function MidCta({ text, href, label, cta, className = "" }: { text: string; href: string; label: string; cta: string; className?: string }) {
  return (
    <aside className={`my-10 flex flex-col gap-4 rounded-cf border border-blue/20 bg-blue/[0.05] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${className}`}>
      <p className="font-display text-[18px] leading-snug font-medium text-ink sm:max-w-[34ch]">{text}</p>
      {href === "/signup" ? (
        // A sign-up button sends a signed-in reader to their own page instead (1 Dec 2026).
        <AccountLink href={href} inLabel={label} cta={cta} className="cf-btn-primary shrink-0 justify-center">
          {label}
        </AccountLink>
      ) : (
        <Link href={href} data-cf-cta={cta} className="cf-btn-primary shrink-0 justify-center">
          {label}
        </Link>
      )}
    </aside>
  );
}
